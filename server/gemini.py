# Server side of the AI features, used by serve.py.
# The API key stays on the server.
#   GET  /api/gemini  answers {"available": true or false}
#   POST /api/gemini  takes {"system", "user", "schema"} and answers {"text"}
# Key: GEMINI_API_KEY variable, or the same line in .env
import http.client
import json
import os
import time
import urllib.error
import urllib.request
from urllib.parse import quote, urlsplit

ENDPOINT = '/api/gemini'
ENV_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.env')
# Changed only by the automated test
GOOGLE = os.environ.get('GEMINI_API_URL', 'https://generativelanguage.googleapis.com/v1beta/models/')
# Fastest first; the next is tried on failure
MODELS = [
    'gemini-2.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-2.5-flash',
    'gemini-flash-latest',
]
MAX_BODY = 60000
ATTEMPT_TIMEOUT = 12  # seconds; the chat waits 20
TOTAL_TIMEOUT = 40
# Words in Google's error message when it does not accept the schema
SCHEMA_WORDS = [
    'schema', 'response_format', 'responseformat', 'response_mime', 'responsemime',
    'generation_config', 'generationconfig', 'unknown name', 'invalid json payload', 'invalid value',
]


def load_key():
    # The variable wins, even when empty (AI off)
    if 'GEMINI_API_KEY' in os.environ:
        return os.environ['GEMINI_API_KEY'].strip()

    if not os.path.exists(ENV_FILE):
        return ''

    try:
        with open(ENV_FILE, encoding='utf-8-sig') as file:
            lines = file.readlines()
    except (OSError, ValueError):
        print('AI: the file .env could not be read. Save it as UTF-8 text.', flush=True)
        return ''

    for line in lines:
        if '=' in line:
            name, value = line.split('=', 1)
            if name.strip() == 'GEMINI_API_KEY':
                return value.strip().strip('"\'')
    return ''


def error_message(data):
    try:
        return str(data['error']['message'])
    except (KeyError, TypeError):
        return ''


def answer_text(data):
    text = ''
    try:
        for part in data['candidates'][0]['content']['parts']:
            if not part.get('thought'):
                text += part.get('text', '')
    except (AttributeError, IndexError, KeyError, TypeError):
        return ''

    # Remove the code block marks that the AI sometimes adds
    for mark in ['```json', '```JSON', '```']:
        text = text.replace(mark, '')
    return text.strip()


def call_model(model, key, body, timeout):
    """Returns (status, answer). Status 0 means that Google gave no usable answer."""
    address = GOOGLE + quote(model) + ':generateContent'
    data = json.dumps(body).encode('utf-8')
    headers = {'Content-Type': 'application/json', 'x-goog-api-key': key}
    request = urllib.request.Request(address, data, headers)

    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        try:
            return error.code, json.load(error)
        except (OSError, ValueError):
            return error.code, {}
    except (OSError, ValueError, http.client.HTTPException):
        return 0, {}


def is_schema_error(status, data):
    if status != 400:
        return False
    message = error_message(data).lower()
    return any(word in message for word in SCHEMA_WORDS)


def try_model(model, key, body, deadline):
    timeout = max(1, min(deadline - time.monotonic(), ATTEMPT_TIMEOUT))
    status, data = call_model(model, key, body, timeout)

    # Retry without the schema if Google rejects it
    if 'generationConfig' in body and is_schema_error(status, data):
        del body['generationConfig']
        timeout = max(1, min(deadline - time.monotonic(), ATTEMPT_TIMEOUT))
        status, data = call_model(model, key, body, timeout)

    return status, data


def should_try_next(status):
    # No answer, unknown model, quota used up or Google server error
    return status == 0 or status == 404 or status == 429 or status >= 500


def ask_gemini(key, system, user, schema):
    """Returns (status, answer) for the browser."""
    body = {
        'systemInstruction': {'parts': [{'text': system}]},
        'contents': [{'role': 'user', 'parts': [{'text': user}]}],
    }
    if schema:
        body['generationConfig'] = {'responseMimeType': 'application/json', 'responseSchema': schema}

    deadline = time.monotonic() + TOTAL_TIMEOUT
    status = 0

    for model in MODELS:
        if deadline - time.monotonic() < 1:
            break

        status, data = try_model(model, key, body, deadline)
        if status == 200:
            return 200, {'text': answer_text(data)}

        # Details go to the terminal only, without the key
        reason = error_message(data).replace(key, '***')[:200]
        print('AI: model', model, 'answered', status or 'nothing', reason, flush=True)

        if not should_try_next(status):
            break

    if status == 429:
        browser_status = 429
    else:
        browser_status = 502
    return browser_status, failure('The AI service is not available right now.')


def failure(message):
    return {'error': {'message': message}}


def is_allowed(headers):
    """Only pages of this website, opened on this computer, may use the key."""
    host = headers.get('Host', '')
    origin = headers.get('Origin')

    try:
        host_name = urlsplit('//' + host).hostname
        same_origin = origin is None or urlsplit(origin).netloc == host
    except ValueError:
        return False

    is_local = host_name in ['localhost', '127.0.0.1']
    # JSON only, so other websites cannot call this
    is_json = headers.get_content_type() == 'application/json'
    return is_local and same_origin and is_json


def reply(handler, status, data):
    body = json.dumps(data).encode('utf-8')
    try:
        handler.send_response(status)
        handler.send_header('Content-Type', 'application/json; charset=utf-8')
        handler.send_header('Content-Length', str(len(body)))
        handler.send_header('Cache-Control', 'no-store')
        if handler.close_connection:
            handler.send_header('Connection', 'close')  # so the browser opens a new one
        handler.end_headers()
        handler.wfile.write(body)
    except ConnectionError:
        handler.close_connection = True  # the visitor left the page


def read_length(headers):
    try:
        return int(headers.get('Content-Length', ''))
    except ValueError:
        return -1


def read_task(raw):
    """Returns (system, user, schema), or None if the request is not valid."""
    try:
        task = json.loads(raw)
        system = task['system']
        user = task['user']
        schema = task.get('schema')
    except (KeyError, TypeError, ValueError):
        return None

    if not isinstance(system, str) or not isinstance(user, str):
        return None
    if schema is not None and not isinstance(schema, dict):
        return None
    return system, user, schema


def answer_get(handler):
    reply(handler, 200, {'available': bool(load_key())})


def answer_post(handler):
    length = read_length(handler.headers)
    if length < 0 or length > MAX_BODY:
        handler.close_connection = True
        reply(handler, 413, failure('The request is too large or has no length.'))
        return

    raw = handler.rfile.read(length)
    if not is_allowed(handler.headers):
        reply(handler, 403, failure('This request is not allowed.'))
        return

    task = read_task(raw)
    if task is None:
        reply(handler, 400, failure('The request is not valid.'))
        return

    key = load_key()
    if not key:
        reply(handler, 503, failure('AI is not set up on this server.'))
        return

    system, user, schema = task
    status, answer = ask_gemini(key, system, user, schema)
    reply(handler, status, answer)
