package mth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Task;
import mth.services.TaskService;

@RestController
@RequestMapping("/taskservice")
@CrossOrigin(origins = "*")
public class Taskcontroller {

	@Autowired
	TaskService taskService;

	@PostMapping("/tasks")
	public Object addTask(@RequestBody Task task) {
		return taskService.addTask(task);
	}

	@GetMapping("/tasks")
	public Object getAllTasks() {
		return taskService.getAllTasks();
	}

	@GetMapping("/tasks/assigned")
	public Object getTasksByAssignedUser(@RequestParam String user) {
		return taskService.getTasksByAssignedUser(user);
	}

	@PutMapping("/tasks/{id}")
	public Object updateTask(@PathVariable String id, @RequestBody Task task) {
		return taskService.updateTask(id, task);
	}

	@DeleteMapping("/tasks/{id}")
	public Object deleteTask(@PathVariable String id) {
		return taskService.deleteTask(id);
	}
}
