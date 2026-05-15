const API = "http://localhost:5000";

let token = "";

async function register() {

  const name = document.getElementById("name").value;

  const email = document.getElementById("email").value;

  const password = document.getElementById("password").value;

  const res = await fetch(`${API}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name,
      email,
      password
    })
  });

  const data = await res.json();

  alert(data.message);
}

async function login() {

  const email = document.getElementById("email").value;

  const password = document.getElementById("password").value;

  const res = await fetch(`${API}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email,
      password
    })
  });

  const data = await res.json();

  token = data.token;

  localStorage.setItem("token", token);

  alert("Login Successful");

  getTasks();
}

async function addTask() {

  const task = document.getElementById("taskInput").value;

  await fetch(`${API}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: JSON.stringify({ task })
  });

  getTasks();
}

async function getTasks() {

  token = localStorage.getItem("token");

  const res = await fetch(`${API}/tasks`, {
    headers: {
      Authorization: token
    }
  });

  const tasks = await res.json();

  const taskList = document.getElementById("taskList");

  taskList.innerHTML = "";

  tasks.forEach((t) => {

    taskList.innerHTML += `
      <div class="task">
        <span>${t.task}</span>

        <button onclick="deleteTask('${t._id}')">
          Delete
        </button>
      </div>
    `;
  });
}

async function deleteTask(id) {

  await fetch(`${API}/tasks/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: token
    }
  });

  getTasks();
}

getTasks();