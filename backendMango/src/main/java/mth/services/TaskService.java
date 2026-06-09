package mth.services;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Task;
import mth.repository.TaskRepository;

@Service
public class TaskService {

	@Autowired
	TaskRepository taskRepository;

	public Object addTask(Task task) {
		try {
			taskRepository.save(task);
			return Map.of("code", 200, "message", "Task added successfully");
		} catch (Exception e) {
			return Map.of("code", 500, "message", e.getMessage());
		}
	}

	public Object getAllTasks() {
		try {
			List<Task> tasks = taskRepository.findAll();
			return Map.of("code", 200, "data", tasks);
		} catch (Exception e) {
			return Map.of("code", 500, "message", e.getMessage());
		}
	}

	public Object getTasksByAssignedUser(String assignedUser) {
		try {
			List<Task> tasks = taskRepository.findByAssignedUserIgnoreCase(assignedUser);
			return Map.of("code", 200, "data", tasks);
		} catch (Exception e) {
			return Map.of("code", 500, "message", e.getMessage());
		}
	}

	public Object updateTask(String id, Task taskData) {
		try {
			Optional<Task> optTask = taskRepository.findById(id);
			if (optTask.isEmpty()) {
				return Map.of("code", 404, "message", "Task not found");
			}

			Task task = optTask.get();
			task.setTitle(taskData.getTitle());
			task.setDescription(taskData.getDescription());
			task.setAssignedUser(taskData.getAssignedUser());
			task.setAssignedBy(taskData.getAssignedBy());
			task.setAssignedDate(taskData.getAssignedDate());
			task.setAssignedTime(taskData.getAssignedTime());
			task.setPriority(taskData.getPriority() == null ? "Medium" : taskData.getPriority());
			task.setStatus(taskData.getStatus());

			Task saved = taskRepository.save(task);
			return Map.of("code", 200, "message", "Task updated successfully", "data", saved);
		} catch (Exception e) {
			return Map.of("code", 500, "message", e.getMessage());
		}
	}

	public Object deleteTask(String id) {
		try {
			taskRepository.deleteById(id);
			return Map.of("code", 200, "message", "Task deleted successfully");
		} catch (Exception e) {
			return Map.of("code", 500, "message", e.getMessage());
		}
	}
}
