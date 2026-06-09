package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.services.RolesService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/authservice")
public class RolesController {
	@Autowired
	RolesService RS;

	@GetMapping("/roles")
	public Object getRoles() {
		return RS.getRoles();
	}

	@GetMapping("/menus")
	public Object getMenus() {
		return RS.getMenus();
	}

	@GetMapping("/rolemenus/{role}")
	public Object getRoleMenus(@PathVariable Long role) {
		return RS.getRoleMenus(role);
	}

	@PostMapping("/addrole")
	public Object addRole(@RequestBody Map<String, Object> data) {
		return RS.addRole(data);
	}

	@PostMapping("/addmenu")
	public Object addMenu(@RequestBody Map<String, Object> data) {
		return RS.addMenu(data);
	}

	@PostMapping("/maprolemenus")
	public Object mapRoleMenus(@RequestBody Map<String, Object> data) {
		return RS.mapRoleMenus(data);
	}
}
