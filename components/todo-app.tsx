"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type SubmitEvent, useState } from "react";
import { createTodo, getTodos, removeTodo, toggleTodo } from "@/lib/todo-api";

const todosQueryKey = ["todos"];

export default function TodoApp() {
  const queryClient = useQueryClient();
  const [newTodoTitle, setNewTodoTitle] = useState("");

  const todosQuery = useQuery({
    queryKey: todosQueryKey,
    queryFn: getTodos,
    staleTime: Infinity,
  });

  const addTodoMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todosQueryKey });
      setNewTodoTitle("");
    },
  });

  const toggleTodoMutation = useMutation({
    mutationFn: toggleTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todosQueryKey });
    },
  });

  const removeTodoMutation = useMutation({
    mutationFn: removeTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todosQueryKey });
    },
  });

  const isMutating =
    addTodoMutation.isPending ||
    toggleTodoMutation.isPending ||
    removeTodoMutation.isPending;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = newTodoTitle.trim();
    if (!title) {
      return;
    }

    addTodoMutation.mutate(title);
  };

  if (todosQuery.isPending) {
    return <p className="text-center text-zinc-600">Loading todos...</p>;
  }

  if (todosQuery.isError) {
    return (
      <div className="mx-auto max-w-xl rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
        <p className="mb-4">Failed to load todos.</p>
        <button
          className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white"
          onClick={() => todosQuery.refetch()}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  const todos = todosQuery.data ?? [];

  return (
    <section className="mx-auto w-full max-w-xl rounded-xl bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-zinc-900">TanStack Todos</h1>
      <p className="mt-2 text-sm text-zinc-500">
        Global todo state is stored in the TanStack Query cache.
      </p>

      <form className="mt-6 flex gap-3" onSubmit={handleSubmit}>
        <input
          className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 outline-none ring-zinc-900 placeholder:text-zinc-400 focus:ring-2"
          disabled={isMutating}
          onChange={(event) => setNewTodoTitle(event.target.value)}
          placeholder="Add a new todo..."
          value={newTodoTitle}
        />
        <button
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          disabled={isMutating}
          type="submit"
        >
          Add
        </button>
      </form>

      <ul className="mt-6 space-y-3">
        {todos.length === 0 ? (
          <li className="rounded-md border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
            No todos yet.
          </li>
        ) : (
          todos.map((todo) => (
            <li
              className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2"
              key={todo.id}
            >
              <label className="flex items-center gap-3">
                <input
                  checked={todo.completed}
                  disabled={isMutating}
                  onChange={() => toggleTodoMutation.mutate(todo.id)}
                  type="checkbox"
                />
                <span
                  className={
                    todo.completed ? "text-zinc-400 line-through" : "text-zinc-800"
                  }
                >
                  {todo.title}
                </span>
              </label>
              <button
                className="text-sm text-red-600 disabled:opacity-60"
                disabled={isMutating}
                onClick={() => removeTodoMutation.mutate(todo.id)}
                type="button"
              >
                Remove
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
