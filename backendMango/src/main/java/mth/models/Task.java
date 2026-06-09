package mth.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "tasks")
public class Task {

	@Id
	private String id;

	private String title;
	private String description;
	private String assignedUser;
	private String assignedBy;
	private String assignedDate;
	private String assignedTime;
	private String priority;
	private String status;

	public String getId() { return id; }
	public void setId(String id) { this.id = id; }
	public String getTitle() { return title; }
	public void setTitle(String title) { this.title = title; }
	public String getDescription() { return description; }
	public void setDescription(String description) { this.description = description; }
	public String getAssignedUser() { return assignedUser; }
	public void setAssignedUser(String assignedUser) { this.assignedUser = assignedUser; }
	public String getAssignedBy() { return assignedBy; }
	public void setAssignedBy(String assignedBy) { this.assignedBy = assignedBy; }
	public String getAssignedDate() { return assignedDate; }
	public void setAssignedDate(String assignedDate) { this.assignedDate = assignedDate; }
	public String getAssignedTime() { return assignedTime; }
	public void setAssignedTime(String assignedTime) { this.assignedTime = assignedTime; }
	public String getPriority() { return priority; }
	public void setPriority(String priority) { this.priority = priority; }
	public String getStatus() { return status; }
	public void setStatus(String status) { this.status = status; }
}
