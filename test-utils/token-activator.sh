#!/usr/bin/env bash

token="$1"
rc="$2"
while :; do
  curl -Sk "http://127.0.0.1/AI/$token/register/$rc" &>/dev/null
done