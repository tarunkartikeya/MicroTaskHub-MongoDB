package mth.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "users")
public class Users {

	@Id
	private String id;

	String fullname;
	String phone;

	@Indexed(unique = true)
	String email;

	String password;
	String token;
	int role;
	int status;

	public String getId() { return id; }
	public void setId(String id) { this.id = id; }
	public String getFullname() { return fullname; }
	public void setFullname(String fullname) { this.fullname = fullname; }
	public String getPhone() { return phone; }
	public void setPhone(String phone) { this.phone = phone; }
	public String getEmail() { return email; }
	public void setEmail(String email) { this.email = email; }
	public String getPassword() { return password; }
	public void setPassword(String password) { this.password = password; }
	public String getToken() { return token; }
	public void setToken(String token) { this.token = token; }
	public int getRole() { return role; }
	public void setRole(int role) { this.role = role; }
	public int getStatus() { return status; }
	public void setStatus(int status) { this.status = status; }
}
