const API_URL = 'https://tasks-service-maks1394.amvera.io';
const BASE_CONFIG: RequestInit = {
  headers: {
    'Content-Type': 'application/json',
  },
};

interface Task {
  id?: number;
  name?: string;
  info?: string;
  isImportant?: boolean;
  isCompleted?: boolean;
}

type CreateTask = Omit<Task, 'id'> & {
  name: string;
};

type UpdateTask = Partial<Omit<Task, 'id'>>;

interface ApiError {
  error: string;
}

class BaseFetchAgent {
  constructor(private _apiUrl: string) {}

  protected fetchRequest = async <ReturnDataType>(url: string, config: RequestInit = {}): Promise<ReturnDataType> => {
    const response = await fetch(`${this._apiUrl}${url}`, { ...BASE_CONFIG, ...config });

    if (response.ok) {
      const data = await response.json();
      return data;
    }

    let errorMessage = response.statusText;
    try {
      const errorData: ApiError = await response.json();
      errorMessage = errorData.error || errorMessage;
    } catch {
      console.warn('Не удалось распарсить ошибку от сервера');
    }
    throw new Error(`HTTP ${response.status}: ${errorMessage}`);
  };
}

class RequestTaskAgent extends BaseFetchAgent {
  constructor() {
    super(API_URL);
  }

  getAllTask = async (): Promise<Task[]> => {
    try {
      const response = this.fetchRequest<Task[]>('/tasks');
      return response;
    } catch (error) {
      throw new Error(`Ошибка получения задач: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  createTask = async (newTask: CreateTask): Promise<Task> => {
    try {
      const response = this.fetchRequest<Task>('/tasks', {
        method: 'POST',
        body: JSON.stringify(newTask),
      });
      return response;
    } catch (error) {
      throw new Error(`Ошибка создания задачи: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  getTaskById = async (id: number): Promise<Task> => {
    try {
      const response = this.fetchRequest<Task>(`/tasks/${id}`);
      return response;
    } catch (error) {
      throw new Error(`Ошибка получения задачи ${id}: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  updateTask = async (id: number, updateData: UpdateTask): Promise<Task> => {
    try {
      const response = this.fetchRequest<Task>(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
      return response;
    } catch (error) {
      throw new Error(`Ошибка обновления задачи ${id}: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  deleteTask = async (id: number): Promise<Task> => {
    try {
      const response = this.fetchRequest<Task>(`/tasks/${id}`, {
        method: 'DELETE',
      });
      return response;
    } catch (error) {
      throw new Error(`Ошибка удаления задачи ${id}: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
}

const requestTaskInstance = new RequestTaskAgent();

requestTaskInstance.getAllTask().then((data) => console.log('Все задачи:', data));

// requestTaskInstance.createTask({
//   name: 'Проверочная задача',
//   info: 'Описание проверочной задачи',
//   isImportant: true,
//   isCompleted: false
// }).then((data) => console.log('Созданная задача:', data));

// requestTaskInstance.getTaskById(1).then((data) => console.log('Задача по ID:', data));

// requestTaskInstance.updateTask(1, {
//   name: 'Обновленная задача',
//   isCompleted: true
// }).then((data) => console.log('Обновленная задача:', data));

// requestTaskInstance.deleteTask(1).then((data) => console.log('Удаленная задача:', data));
