package mth.controller;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import mth.models.JwtTokens;
import mth.models.Users;
import mth.repository.JwtTokensRepository;
import mth.services.JwtService;
import mth.services.UsersService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/authservice")
public class UsersController {

	@Autowired
	UsersService US;

	@Autowired
	JwtService JS;

	@Autowired
	JwtTokensRepository JTR;

	@PostMapping("/signup")
	public Object signup(@RequestBody Users U)
	{
		return US.signup(U);
	}

	@PostMapping("/signin")
	public Object signin(
			@RequestBody Map<String, Object> data,
			HttpServletResponse response)
	{
		Object res = US.signin(data);

		if (res instanceof Map<?, ?>) {
			@SuppressWarnings("unchecked")
			Map<String, Object> result = (Map<String, Object>) res;

			Object code = result.get("code");

			if (code != null && Integer.parseInt(code.toString()) == 200) {
				var jwt = result.get("jwt") == null ? "" : result.get("jwt").toString();

				ResponseCookie cookie = ResponseCookie.from("token", jwt)
					.path("/")
					.httpOnly(true)
					.sameSite("Lax")
					.maxAge(Duration.ofDays(1))
					.build();

				response.setHeader(HttpHeaders.SET_COOKIE, cookie.toString());
			}
		}

		return res;
	}

	@GetMapping("/uinfo")
	public Object uinfo(
			@CookieValue(value = "token", required = false) String tokenCookie,
			@RequestHeader(value = "Token", required = false) String tokenHeader)
	{
		String token = tokenCookie != null ? tokenCookie : tokenHeader;
		return US.uinfo(token);
	}

	@GetMapping("/test")
	public String testMethod()
	{
		return "Welcome I'm fine";
	}

	@PostMapping("/logout")
	public Object logout(
			@CookieValue(value = "token", required = false) String tokenCookie,
			@RequestHeader(value = "Token", required = false) String tokenHeader,
			HttpServletResponse response)
	{
		String token = tokenCookie != null ? tokenCookie : tokenHeader;

		US.logout(token);

		ResponseCookie cookie = ResponseCookie.from("token", "")
			.path("/")
			.httpOnly(true)
			.sameSite("Lax")
			.maxAge(0)
			.build();

		response.setHeader(HttpHeaders.SET_COOKIE, cookie.toString());

		Map<String, Object> result = new HashMap<>();
		result.put("code", 200);
		result.put("message", "Logged out successfully.");

		return result;
	}

	@PostMapping("/generateprofilejwt")
	public Object generateProfileJwt(
			@RequestBody Map<String, Object> data,
			@CookieValue(value = "token", required = false) String tokenCookie,
			@RequestHeader(value = "Token", required = false) String tokenHeader)
	{
		Map<String, Object> result = new HashMap<>();

		try {
			String loginToken = tokenCookie != null ? tokenCookie : tokenHeader;

			if (loginToken == null || loginToken.isBlank()) {
				result.put("code", 401);
				result.put("message", "Login required.");
				return result;
			}

			Map<String, Object> accountData = JS.validateJWT(loginToken);
			String accountUsername = accountData.get("username") == null ? "" : accountData.get("username").toString();
			String accountRole = accountData.get("role") == null ? "" : accountData.get("role").toString();

			Object section = data.get("section");
			Object date = data.get("date");

			if (section == null || section.toString().isBlank()
					|| date == null || date.toString().isBlank()) {
				result.put("code", 400);
				result.put("message", "Section and date are required.");
				return result;
			}

			data.put("username", accountUsername);
			data.put("role", accountRole);

			String token = JS.generateProfileJWT(data).toString();

			JwtTokens jwtToken = new JwtTokens();
			jwtToken.setName(data.get("name") == null ? "" : data.get("name").toString());
			jwtToken.setSection(data.get("section") == null ? "" : data.get("section").toString());
			jwtToken.setDate(data.get("date") == null ? "" : data.get("date").toString());
			jwtToken.setRole(accountRole);
			jwtToken.setUsername(accountUsername);
			jwtToken.setToken(token);
			jwtToken.setCreatedAt(LocalDateTime.now());
			JTR.save(jwtToken);

			result.put("code", 200);
			result.put("token", token);
			result.put("message", "JWT token generated.");
		}
		catch (Exception e) {
			result.put("code", 500);
			result.put("message", e.getMessage());
		}

		return result;
	}

	@PostMapping("/verifyprofilejwt")
	public Object verifyProfileJwt(
			@RequestBody Map<String, Object> data,
			@CookieValue(value = "token", required = false) String tokenCookie,
			@RequestHeader(value = "Token", required = false) String tokenHeader)
	{
		Map<String, Object> result = new HashMap<>();

		try {
			String loginToken = tokenCookie != null ? tokenCookie : tokenHeader;

			if (loginToken == null || loginToken.isBlank()) {
				result.put("code", 401);
				result.put("message", "Login required.");
				return result;
			}

			Map<String, Object> accountData = JS.validateJWT(loginToken);
			String accountUsername = accountData.get("username") == null ? "" : accountData.get("username").toString();

			Object token = data.get("token");

			if (token == null || token.toString().isBlank()) {
				result.put("code", 400);
				result.put("message", "JWT token is required.");
				return result;
			}

			JwtTokens savedToken = JTR.findByToken(token.toString());

			if (savedToken == null)
				throw new Exception("Token not found in database.");

			if (!accountUsername.equals(savedToken.getUsername()))
				throw new Exception("Token does not belong to this account.");

			result.put("code", 200);
			result.put("data", JS.validateProfileJWT(token.toString()));
			result.put("message", "JWT token verified.");
		}
		catch (Exception e) {
			result.put("code", 401);
			result.put("message", "Wrong or invalid JWT token.");
		}

		return result;
	}

	// ===== LIST USERS =====

	@GetMapping("/listusers")
	public Object listusers()
	{
		return US.listusers();
	}

	@PostMapping("/updateuserstatus")
	public Object updateUserStatus(
			@RequestBody Map<String, Object> data)
	{
		return US.updateUserStatus(data);
	}
}
