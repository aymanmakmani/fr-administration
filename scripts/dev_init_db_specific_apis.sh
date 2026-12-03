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
    parameters=${4}
    if [ -z "${parameters}" ]; then
        http_status=$(curl -X "${method}" -o /dev/null -s -w "%{http_code}" --header 'Accept: application/json' "${url}")
    else
        http_status=$(curl -X "${method}" -d "${parameters}" -o /dev/null -s -w "%{http_code}" --header 'Accept: application/json' "${url}")
    fi
    if [ "${http_status}" != "${expected_http_status}" ]; then
        echo "${method} ${url} ${parameters} ${http_status} while expecting ${expected_http_status}"
        exit 1
    fi
}

get() {
    request GET "${1}" "${2}" "${3}"
}

post() {
    request POST "${1}" "${2}" "${3}"
}

login_response=$(command curl -s -X POST -d 'username=0&password=dev_test_password' "${API_BASE_URL}/auth/login")
ACCESS_TOKEN=$(printf '%s' "${login_response}" | sed -n 's/.*"access_token":"\([^"]*\)".*/\1/p')
if [ -z "${ACCESS_TOKEN}" ]; then
    echo 'Could not obtain a JWT. Start the backend with the development test database and create its test account first.'
    exit 1
fi

post "${API_BASE_URL}/users" 201 'firstname=John&lastname=Doe&age=23&password=valid_password'
post "${API_BASE_URL}/users" 201 'firstname=Janette&lastname=Doe&age=32&password=valid_password'
post "${API_BASE_URL}/associations" 201 'idUsers[]=1&idUsers[]=2&name=Assoc1'
post "${API_BASE_URL}/associations" 201 'idUsers[]=1&idUsers[]=2&name=Assoc2'
post "${API_BASE_URL}/roles" 201 'name=member&idUser=1&idAssociation=1'
post "${API_BASE_URL}/roles" 201 'name=president&idUser=2&idAssociation=1'
post "${API_BASE_URL}/roles" 201 'name=treasurer&idUser=1&idAssociation=2'
post "${API_BASE_URL}/roles" 201 'name=member&idUser=2&idAssociation=2'
post "${API_BASE_URL}/minutes" 201 'content=blablabla&idVoters[]=1&idVoters[]=2&date=12/12/2021&idAssociation=1'
post "${API_BASE_URL}/minutes" 201 'content=blablabla&idVoters[]=2&date=25/12/2021&idAssociation=1'
post "${API_BASE_URL}/minutes" 201 'content=blablabla&idVoters[]=1&date=30/12/2021&idAssociation=1'
