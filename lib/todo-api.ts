export type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

const STORAGE_KEY = "tanstack-query-demo/todos";

const defaultTodos: Todo[] = [
  { id: 1, title: "Read TanStack Query quick-start", completed: true },
  { id: 2, title: "Create global todo state", completed: false },
];

let todos: Todo[] = [...defaultTodos];
let nextId = 3;

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

const getNextId = (items: Todo[]) =>
  items.reduce((maxId, todo) => Math.max(maxId, todo.id), 0) + 1;

const isTodo = (value: unknown): value is Todo => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const todo = value as Record<string, unknown>;
  return (
    typeof todo.id === "number" &&
    typeof todo.title === "string" &&
    typeof todo.completed === "boolean"
  );
};

const saveTodos = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
};

const loadTodos = () => {
  if (typeof window === "undefined") {
    return;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    saveTodos();
    return;
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed) || !parsed.every(isTodo)) {
      throw new Error("Invalid todos in storage");
    }

    todos = parsed;
    nextId = getNextId(todos);
  } catch {
    todos = [...defaultTodos];
    nextId = getNextId(todos);
    saveTodos();
  }
};

export async function getTodos(): Promise<Todo[]> {
  await wait(200);
  loadTodos();
  return [...todos];
}

export async function createTodo(title: string): Promise<Todo> {
  await wait(150);
  loadTodos();
  const todo: Todo = { id: nextId, title, completed: false };
  nextId += 1;
  todos = [todo, ...todos];
  saveTodos();
  return todo;
}

export async function toggleTodo(id: number): Promise<Todo | null> {
  await wait(100);
  loadTodos();
  let updatedTodo: Todo | null = null;

  todos = todos.map((todo) => {
    if (todo.id !== id) {
      return todo;
    }

    updatedTodo = { ...todo, completed: !todo.completed };
    return updatedTodo;
  });

  saveTodos();
  return updatedTodo;
}

export async function removeTodo(id: number): Promise<void> {
  await wait(100);
  loadTodos();
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
}
