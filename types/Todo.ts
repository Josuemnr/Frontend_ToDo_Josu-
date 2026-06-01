export type Todo = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  owner?: { id: string; fullName: string; email: string } | null;
};

export type CreateTodoDto = {
  title: string;
  description: string;
};

export type UpdateTodoDto = {
  title: string;
  description: string;
  completed: boolean;
};
