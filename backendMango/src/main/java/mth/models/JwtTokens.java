package mth.models;

import java.time.LocalDateTime;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "jwttokens")
public class JwtTokens {

	@Id
	private String id;

	String name;
	String section;
	String date;
	String role;
	String username;

	@Indexed(unique = true)
	String token;

	LocalDateTime createdAt;

	public String getId() { return id; }
	public void setId(String id) { this.id = id; }
	public String getName() { return name; }
	public void setName(String name) { this.name = name; }
	public String getSection() { return section; }
	public void setSection(String section) { this.section = section; }
	public String getDate() { return date; }
	public void setDate(String date) { this.date = date; }
	public String getRole() { return role; }
	public void setRole(String role) { this.role = role; }
	public String getUsername() { return username; }
	public void setUsername(String username) { this.username = username; }
	public String getToken() { return token; }
	public void setToken(String token) { this.token = token; }
	public LocalDateTime getCreatedAt() { return createdAt; }
	public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
