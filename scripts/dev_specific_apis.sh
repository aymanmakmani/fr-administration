#!/bin/sh

API_BASE_URL=${API_BASE_URL:-http://localhost:3000}
ACCESS_TOKEN=

curl() {
    if [ -n "${ACCESS_TOKEN}" ]; then
        command curl "$@" --header "Authorization: Bearer ${ACCESS_TOKEN}"
    else
        command curl "$@"
    fi
}

request() {
    method=${1}
    url=${2}
    expected_http_status=${3}
    response_file=${4:-/tmp/output_curl}
    http_status=$(curl -X "${method}" -o "${response_file}" -s -w "%{http_code}" --header 'Accept: application/json' "${url}")
    cat "${response_file}"
    echo
    if [ "${http_status}" != "${expected_http_status}" ]; then
        echo "${method} ${url} ${http_status} while expecting ${expected_http_status}"
        exit 1
    fi
}

get() {
    request GET "${1}" "${2}" "${3}"
}

login_response=$(command curl -s -X POST -d 'username=0&password=dev_test_password' "${API_BASE_URL}/auth/login")
ACCESS_TOKEN=$(printf '%s' "${login_response}" | sed -n 's/.*"access_token":"\([^"]*\)".*/\1/p')
if [ -z "${ACCESS_TOKEN}" ]; then
    echo 'Could not obtain a JWT. Run dev_init_db_specific_apis.sh first.'
    exit 1
fi

get "${API_BASE_URL}/users/1/roles" 200
get "${API_BASE_URL}/users/2/roles" 200
get "${API_BASE_URL}/roles/users/member" 200
get "${API_BASE_URL}/roles/users/president" 200
get "${API_BASE_URL}/associations/1/minutes?sort=date" 200
get "${API_BASE_URL}/associations/1/minutes?sort=date&order=ASC" 200
