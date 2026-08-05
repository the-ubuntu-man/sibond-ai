#!/usr/bin/env bash

token="$1"
baseurl="http://127.0.0.1:80/AI/$token"

if [ -z "$token" ]; then
  echo "Missing Token"
  exit 1
fi

menu () {
  echo -e "\n1: prompt\n2: get prompt\n3: respond\n4: get response\n5: clear response and prompt\n6: exit"
  read -rp "[test menu]> " option

  if [ "$option" -eq 1 ]; then
    read -r prompt
    curl -SkX POST -H "Content-Type: application/json" -d "{ \"prompt\": \"$prompt\" }" "$baseurl/prompt"
    menu
  elif [ "$option" -eq 2 ]; then
    curl -Sk "$baseurl/get_prompt"
    menu
  elif [ "$option" -eq 3 ]; then
    read -r res
    curl -SkX POST -H "Content-Type: application/json" -d "{ \"response\": \"$res\" }" "$baseurl/respond"
    menu
  elif [ "$option" -eq 4 ]; then
    curl -Sk "$baseurl/get_response"
    menu
  elif [ "$option" -eq 5 ]; then
    curl -Sk "$baseurl/clear"
    menu
  fi
}
menu