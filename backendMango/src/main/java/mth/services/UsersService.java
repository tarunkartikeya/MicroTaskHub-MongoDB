package mth.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Menus;
import mth.models.Rolesmapping;
import mth.models.Users;
import mth.repository.MenusRepository;
import mth.repository.RolesmappingRepository;
import mth.repository.UsersRepository;

@Service
public class UsersService {

	@Autowired
	UsersRepository UR;

	@Autowired
	MenusRepository MR;

	@Autowired
	RolesmappingRepository RMR;

	@Autowired
	JwtService JWT;

	// ================= SIGNUP =================

	public Object signup(Users U) {
		Map<String, Object> response = new HashMap<>();
		try {
			Optional<Users> existing = UR.findByEmail(U.getEmail());
			if (existing.isPresent()) {
				response.put("code", 501);
				response.put("message", "Email ID already registered");
			} else {
				U.setStatus(1);
				UR.save(U);
				response.put("code", 200);
				response.put("message", "User account has been created.");
			}
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	// ================= SIGNIN =================

	public Object signin(Map<String, Object> data) {
		Map<String, Object> response = new HashMap<>();
		try {
			String username = data.get("username").toString();
			String password = data.get("password").toString();

			Optional<Users> userOpt = UR.findByEmailAndPassword(username, password);

			if (userOpt.isPresent()) {
				Users U = userOpt.get();

				if (U.getStatus() != 1) {
					response.put("code", 403);
					response.put("message", "Your account is inactive. Please contact admin.");
					return response;
				}

				String jwt = JWT.generateJWT(username, U.getRole()).toString();
				U.setToken(jwt);
				UR.save(U);

				response.put("code", 200);
				response.put("jwt", jwt);
			} else {
				response.put("code", 404);
				response.put("message", "Invalid Credentials!");
			}
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	// ================= USER INFO =================

	public Object uinfo(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			String email = (String) payload.get("username");

			Optional<Users> userOpt = UR.findByEmail(email);
			if (userOpt.isEmpty()) {
				response.put("code", 404);
				response.put("message", "User not found");
				return response;
			}

			Users U = userOpt.get();

			if (U.getToken() == null || !U.getToken().equals(token)) {
				throw new Exception("Invalid Token!");
			}

			// Get menus via rolesmapping
			List<Rolesmapping> mappings = RMR.findByRole((long) U.getRole());
			List<Long> mids = mappings.stream().map(Rolesmapping::getMid).collect(Collectors.toList());
			List<Menus> menuList = MR.findAll().stream()
					.filter(m -> mids.contains(m.getMid()))
					.collect(Collectors.toList());

			response.put("code", 200);
			response.put("fullname", U.getFullname());
			response.put("email", U.getEmail());
			response.put("username", U.getEmail());
			response.put("phone", U.getPhone());
			response.put("role", U.getRole());
			response.put("menulist", menuList);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	// ================= LIST USERS =================

	public Object listusers() {
		Map<String, Object> response = new HashMap<>();
		try {
			List<Users> users = UR.findAll();
			response.put("code", 200);
			response.put("data", users);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	// ================= LOGOUT =================

	public Object logout(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Optional<Users> userOpt = UR.findByToken(token);
			if (userOpt.isPresent()) {
				Users U = userOpt.get();
				U.setToken(null);
				UR.save(U);
			}
			response.put("code", 200);
			response.put("message", "Logged out successfully.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	// ================= UPDATE USER STATUS =================

	public Object updateUserStatus(Map<String, Object> data) {
		Map<String, Object> response = new HashMap<>();
		try {
			String id = data.get("id").toString();
			int status = Integer.parseInt(data.get("status").toString());

			Optional<Users> userOpt = UR.findById(id);
			if (userOpt.isEmpty()) {
				response.put("code", 404);
				response.put("message", "User not found");
				return response;
			}

			Users U = userOpt.get();
			U.setStatus(status);
			UR.save(U);

			response.put("code", 200);
			response.put("message", "User status has been updated.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}
