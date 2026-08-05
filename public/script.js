var ai_interval_id;
let token = null;
let RC = null;
let attached = false;

function stop_loading_response() {
  document.querySelectorAll(".loader").forEach((loader) => {
    loader.remove();
  });

  const bubble = document.createElement("div");
  bubble.classList.add("bubble");
  bubble.classList.add("stopped");
  bubble.textContent = "Response Stopped.";
  document.querySelector(".chat").appendChild(bubble);
  document.querySelector("#input").readOnly = false;
  document.querySelector("input[type='submit']").value = "Go";
}

function setAttached(value) {
  attached = !attached;
  document.querySelector(".status_span").innerHTML = value
    ? `Attached, <br>Token: ${token}<br>Code: ${RC}`
    : "Not Attached";

  document.querySelector(".chat").innerHTML = "";
}

async function AI_Response_Await(prompt_element, go_button) {
  prompt_element.readOnly = true;
  go_button.value = "\u25A0";
  const bubble = document.createElement("div");
  bubble.classList.add("bubble");
  bubble.classList.add("loader");
  bubble.textContent = "Loading...";
  document.querySelector(".chat").appendChild(bubble);

  ai_interval_id = setInterval(async () => {
    const response = await fetch(`${location.origin}/AI/${token}/get_response`);
    const data = await response.json();

    if (data.value != null) {
      document.querySelectorAll(".loader").forEach((loader) => {
        loader.remove();
      });

      const ai_bubble = document.createElement("div");
      ai_bubble.classList.add("bubble");
      ai_bubble.classList.add("ai");
      ai_bubble.textContent = data.value;
      document.querySelector(".chat").appendChild(ai_bubble);

      prompt_element.readOnly = false;
      go_button.value = "Go";
      clearInterval(ai_interval_id);
    }
  }, 1250);
}

document
  .querySelector(".attach-button-tk")
  .addEventListener("click", async function () {
    if (!attached) {
      token = prompt("Token:");
      alert("press any key to continue after turning on the shortcut");
      const response = await fetch(`${location.origin}/AI/${token}/get_rc`);
      const data = await response.json();
      if (!data.rc) {
        alert("Please start the shortcut first");
        token = null;
        return;
      }
      RC = data.rc;
      if (token.trim() == "") {
        alert("Please insert a token");
        return;
      }
      setAttached(true);
      this.textContent = "detach";
      document.querySelector(".attach-button-rc").disabled = true;
    } else {
      token = null;
      RC = null;
      setAttached(false);
      this.textContent = "attach via token";
      document.querySelector(".attach-button-rc").disabled = false;
    }
  });

document
  .querySelector(".attach-button-rc")
  .addEventListener("click", async function () {
    if (!attached) {
      RC = prompt("code:");
      alert("press any key to continue after turning on the shortcut");
      const response = await fetch(`${location.origin}/AI/${RC}/get_token`);
      const data = await response.json();
      if (!data.token) {
        alert("Please start the shortcut first");
        RC = null;
        return;
      }
      token = data.token;
      const response2 = await fetch(`${location.origin}/AI/${token}/get_rc`);
      const data2 = await response2.json();
      if (!data2.rc) {
        alert("Please start the shortcut first");
        token = null;
        RC = null;
        return;
      }
      if (token.trim() == "") {
        alert("Please insert a code");
        return;
      }
      setAttached(true);
      this.textContent = "detach";
      document.querySelector(".attach-button-tk").disabled = true;
    } else {
      RC = null;
      token = null;
      setAttached(false);
      this.textContent = "attach via code";
      document.querySelector(".attach-button-tk").disabled = false;
    }
  });

document
  .querySelector("#AI_prompt")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    if (document.querySelector("#AI_prompt input").value == "\u25A0") {
      stop_loading_response();
      return;
    }

    const response = await fetch(`${location.origin}/AI/${token}/is_active`);
    const data = await response.json();
    if (!data.active) {
      alert("Token not activated");
      return;
    }

    const user_prompt = document.querySelector("#input").value;
    if (!attached) {
      alert("Please attach to your token");
      return;
    }

    if (!user_prompt.trim()) return;

    await fetch(`${location.origin}/AI/${token}/prompt`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt: user_prompt }),
    });

    const bubble = document.createElement("div");
    bubble.classList.add("bubble");
    bubble.classList.add("user");
    bubble.textContent = user_prompt;
    document.querySelector(".chat").appendChild(bubble);
    document.querySelector("#input").value = "";

    await AI_Response_Await(
      document.querySelector("#input"),
      document.querySelector("input[type='submit']"),
    );
  });
