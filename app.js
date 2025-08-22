const express = require("express");
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const path = require("path");
const app = express();
app.use(express.json());

const dbPath = path.join(__dirname, "todoApplication.db");
let db = null;

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
    app.listen(3000, () => {
      console.log("Server Running on http://localhost:3000");
    });
  } catch (e) {
    console.log(`DB ERROR : ${e.message}`);
    process.exit(1);
  }
};

initializeDBAndServer();

//get, where status = todo

app.get("/todos/", async (request, response) => {
  let getToDoQuery = "";
  const { search_q = "", status, priority } = request.query;

  if (status !== undefined && priority !== undefined) {
    getToDoQuery = `SELECT * FROM todo
            WHERE priority = '${priority}' AND
            status = '${status}' AND todo  LIKE '%${search_q}%'`;
  } else if (priority !== undefined) {
    getToDoQuery = `SELECT * FROM todo
          WHERE todo LIKE '%${search_q}%' AND
          priority = '${priority}'`;
  } else if (status !== undefined) {
    getToDoQuery = `SELECT * FROM todo
          WHERE todo LIKE '%${search_q}%' AND
          status = '${status}'`;
  } else {
    getToDoQuery = `SELECT * FROM todo
        WHERE todo LIKE '%${search_q}%'`;
  }

  const data = await db.all(getToDoQuery);
  response.send(data);
});

//get unique todo
app.get("/todos/:todoId/", async (request, response) => {
  const { todoId } = request.params;
  getToDoQuery = `SELECT * FROM todo
    WHERE id = ${todoId}`;
  const data = await db.get(getToDoQuery);
  response.send(data);
});

//create a todo
app.post("/todos/", async (request, response) => {
  const { id, todo, priority, status } = request.body;
  const createTodoQuery = `INSERT INTO todo(id,todo,priority,status)
    VALUES(${id},'${todo}','${priority}','${status}')`;
  const data = await db.run(createTodoQuery);
  response.send("Todo Successfully Added");
});

//update status
app.put("/todos/:todoId/", async (request, response) => {
  const { todoId } = request.params;
  const { status, priority, todo } = request.body;
  let updateValue = "";
  let updateTodoQuery = "";
  if (status !== undefined) {
    updateValue = "Status";
    updateTodoQuery = `UPDATE todo SET
    status = '${status}' WHERE id = ${todoId}`;
  } else if (priority !== undefined) {
    updateValue = "Priority";
    updateTodoQuery = `UPDATE todo SET
    priority = '${priority}' WHERE id = ${todoId}`;
  } else if (todo !== undefined) {
    updateValue = "Todo";
    updateTodoQuery = `UPDATE todo SET
    todo = '${todo}' WHERE id = ${todoId}`;
  }
  const data = await db.run(updateTodoQuery);
  response.send(`${updateValue} Updated`);
});

//Delete todo
app.delete("/todos/:todoId/", async (request, response) => {
  const { todoId } = request.params;
  const deleteTodoQuery = `DELETE FROM todo
    WHERE id = ${todoId}`;
  const data = await db.run(deleteTodoQuery);
  response.send("Todo Deleted");
});

module.exports = app;
