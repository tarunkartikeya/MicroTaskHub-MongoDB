import React, { useEffect, useMemo, useRef, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';
import okByeSound from '../../okbye.mp4';

const fallbackMenus = [
    { mid: 1, icon: "dashboard.png", menu: "Dashboard" },
    { mid: 2, icon: "mytask.png", menu: "My Tasks" },
    { mid: 3, icon: "taskmanager.png", menu: "Task Manager" },
    { mid: 4, icon: "usermanager.png", menu: "User Manager" },
    { mid: 5, icon: "myprofile.png", menu: "My Profile" },
    { mid: 6, icon: "usermanager.png", menu: "Roles" },
    { mid: 7, icon: "usermanager.png", menu: "Role Manager" },
    { mid: 8, icon: "mytask.png", menu: "Menu" },
    { mid: 9, icon: "padlock.png", menu: "JWT Token" }
];

const adminOnlyMenus = [
    "Task Manager",
    "User Manager",
    "Role Manager",
    "Roles"
];

const userMenuNames = [
    "Dashboard",
    "My Tasks",
    "My Profile",
    "Menu",
    "JWT Token"
];

const adminMenuNames = [
    "Dashboard",
    "User Manager",
    "Task Manager",
    "Roles",
    "My Profile",
    "JWT Token"
];

function normalizeMenuName(menuName) {
    return menuName === "My Task" ? "My Tasks" : menuName;
}

function normalizeRoleName(roleName) {
    return String(roleName || "").trim().toLowerCase();
}

function normalizeLookupValue(value) {
    return String(value || "").trim().toLowerCase();
}

const userStatusStorageKey = "user-status-overrides";

const Home = () => {

    const isElanAdmin =
        localStorage.getItem("username")
        === "elan77@gmail.com";

    const [fullname, setFullname] = useState("");
    const [userEmail, setUserEmail] = useState("");
    const [userRole, setUserRole] = useState("");
    const [userPhone, setUserPhone] = useState("");
    const [userName, setUserName] = useState(localStorage.getItem("username") || "");
    const [resetCurrentPassword, setResetCurrentPassword] = useState("");
    const [resetNewPassword, setResetNewPassword] = useState("");
    const [resetConfirmPassword, setResetConfirmPassword] = useState("");
    const [resetMessage, setResetMessage] = useState("");
    const [resetError, setResetError] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const okByeSoundRef = useRef(null);
    const [menuList, setMenuList] = useState([]);
    
    const [selectedMenu, setSelectedMenu] =
        useState(isElanAdmin ? "Roles" : "Dashboard");

    const [roleName, setRoleName] = useState("");

    const [menuName, setMenuName] = useState("");

    const [selectedRole, setSelectedRole] =
        useState("");

    const [selectedMenuIds, setSelectedMenuIds] =
        useState([]);

    const [users, setUsers] = useState([]);

    const [taskName, setTaskName] = useState("");

    const [taskDescription, setTaskDescription] = useState("");

    const [selectedTaskUser, setSelectedTaskUser] = useState("");

    const [selectedTask, setSelectedTask] = useState("");

    const [taskDate, setTaskDate] = useState("");

    const [taskTime, setTaskTime] = useState("");

    const [taskStatus, setTaskStatus] = useState("Pending");
    const [taskPriority, setTaskPriority] = useState("Medium");

    const [taskList, setTaskList] = useState([]);

    const [assignedTaskList, setAssignedTaskList] = useState([]);

    const [jwtForm, setJwtForm] = useState({
        section: "",
        date: ""
    });

    const [jwtToken, setJwtToken] = useState("");

    const [jwtExtractedData, setJwtExtractedData] = useState(null);

    const [jwtMessage, setJwtMessage] = useState("");

    const [roles, setRoles] = useState([
        { role: 1, rolename: "User" },
        { role: 2, rolename: "Manager" },
        { role: 3, rolename: "Admin" }
    ]);

    const [allMenus, setAllMenus] =
        useState(fallbackMenus);

    const isAdmin =
        isElanAdmin
        || normalizeRoleName(userRole) === "admin"
        || String(userRole) === "3";

    const visibleMenus = useMemo(() => {

        const order = [
            "Dashboard",
            "User Manager",
            "Task Manager",
            "Roles",
            "My Profile",
            "JWT Token",
            "Menu",
            "User Manager",
            "Role Manager"
        ];

        const merged = new Map();

        const sourceMenus =
            !isAdmin
                ? fallbackMenus.filter(
                    (menu) => userMenuNames.includes(menu.menu)
                )
            : fallbackMenus.filter(
                (menu) =>
                    adminMenuNames.includes(menu.menu)
            );

        sourceMenus.forEach((menu) => {
            if (menu && menu.menu) {
                const menuName = normalizeMenuName(menu.menu);
                const fallbackMenu =
                    fallbackMenus.find(
                        (item) => item.menu === menuName
                    );

                merged.set(menuName, {
                    ...fallbackMenu,
                    ...menu,
                    menu: menuName
                });
            }
        });

        if (isAdmin && !merged.has("Roles")) {
            merged.set("Roles", {
                mid: "roles",
                icon: "usermanager.png",
                menu: "Roles"
            });
        }

        return Array.from(merged.values()).sort((a, b) => {
            const aIndex = order.indexOf(a.menu);
            const bIndex = order.indexOf(b.menu);
            return (aIndex === -1 ? order.length : aIndex)
                - (bIndex === -1 ? order.length : bIndex);
        });

    }, [isAdmin, menuList]);

    useEffect(() => {
        if (
            visibleMenus.length
            && !visibleMenus.some(
                (menu) => menu.menu === selectedMenu
            )
        ) {
            setSelectedMenu(visibleMenus[0].menu);
        }
    }, [selectedMenu, visibleMenus]);

    const myAssignedTasks = useMemo(() => {
        const currentUserKeys = [
            fullname,
            userName,
            userEmail,
            localStorage.getItem("username")
        ]
            .filter(Boolean)
            .map(normalizeLookupValue);

        return assignedTaskList.filter((task) => {
            const assignedUserKeys = [
                task.assignedUser,
                task.assigneduser,
                task.assignedTo,
                task.assigned_to,
                task.user,
                task.username,
                task.email
            ]
                .filter(Boolean)
                .map(normalizeLookupValue);

            return assignedUserKeys.some((assignedUser) =>
                currentUserKeys.includes(assignedUser)
            );
        });
    }, [assignedTaskList, fullname, userEmail, userName]);

    const assignableUsers = useMemo(() =>
        users.filter((user) =>
            !isAdminRole(user.role)
        ),
    [roles, users]);

    const dashboardMetrics = useMemo(() => {
        const dashboardTasks =
            assignedTaskList.length
                ? assignedTaskList
                : taskList;

        const totalTasks = dashboardTasks.length;

        const countStatus = (matcher) =>
            dashboardTasks.filter((task) =>
                matcher(
                    normalizeLookupValue(
                        task.status || task.taskStatus
                    )
                )
            ).length;

        const completedTasks = countStatus((status) =>
            status.includes("completed")
            || status.includes("complete")
            || status.includes("done")
        );

        const inProgressTasks = countStatus((status) =>
            status.includes("progress")
            || status.includes("doing")
        );

        const notStartedTasks =
            Math.max(totalTasks - completedTasks - inProgressTasks, 0);

        const priorityCounts = dashboardTasks.reduce(
            (counts, task) => {
                const priority = normalizeLookupValue(
                    task.priority
                    || task.priorityName
                    || task.taskPriority
                    || "medium"
                );

                if (priority.includes("high"))
                    counts.high += 1;
                else if (priority.includes("low"))
                    counts.low += 1;
                else
                    counts.medium += 1;

                return counts;
            },
            { high: 0, medium: 0, low: 0 }
        );

        const completedPercent =
            totalTasks
                ? Math.round((completedTasks / totalTasks) * 100)
                : 0;

        const highPriorityPercent =
            totalTasks
                ? Math.round((priorityCounts.high / totalTasks) * 100)
                : 0;

        const roleCount = roles.length || 0;

        return {
            totalUsers: users.length,
            totalRoles: roleCount,
            totalMenus: allMenus.length,
            totalTasks,
            completedTasks,
            inProgressTasks,
            notStartedTasks,
            priorityCounts,
            completedPercent,
            highPriorityPercent,
            usersPerRole: roleCount
                ? (users.length / roleCount).toFixed(1)
                : "0.0",
            menusPerRole: roleCount
                ? (allMenus.length / roleCount).toFixed(1)
                : "0.0"
        };
    }, [allMenus, assignedTaskList, roles, taskList, users]);

    const userDashboardMetrics = useMemo(() => {
        const dashboardTasks =
            myAssignedTasks.length
                ? myAssignedTasks
                : assignedTaskList;

        const totalTasks = dashboardTasks.length;

        const completedTasks = dashboardTasks.filter((task) => {
            const status = normalizeLookupValue(task.status || task.taskStatus);
            return status.includes("completed")
                || status.includes("complete")
                || status.includes("done");
        }).length;

        const inProgressTasks = dashboardTasks.filter((task) => {
            const status = normalizeLookupValue(task.status || task.taskStatus);
            return status.includes("progress")
                || status.includes("doing");
        }).length;

        const pendingTasks =
            Math.max(totalTasks - completedTasks - inProgressTasks, 0);

        return {
            totalTasks,
            completedTasks,
            inProgressTasks,
            pendingTasks,
            completedPercent:
                totalTasks
                    ? Math.round((completedTasks / totalTasks) * 100)
                    : 0,
            visibleMenuCount: visibleMenus.length,
            roleName: getRoleName(userRole) || "User",
            recentTasks: dashboardTasks.slice(0, 3)
        };
    }, [assignedTaskList, myAssignedTasks, userRole, visibleMenus]);

    function loadUinfo(res) {

        setIsProgress(false);

        if (res.code != 200)
            return;

        setFullname(res.fullname || "");
        setUserEmail(res.email || res.username || localStorage.getItem("username") || "");
        setUserRole(res.role || res.rolename || "");
        setUserPhone(res.phone || res.mobile || "");
        setUserName(res.username || localStorage.getItem("username") || "");
        setMenuList(res.menulist || []);
    }

    async function resetPassword() {
        setResetMessage("");
        setResetError("");

        if (!resetCurrentPassword || !resetNewPassword || !resetConfirmPassword) {
            setResetError("Please fill in all password fields.");
            return;
        }

        if (resetNewPassword !== resetConfirmPassword) {
            setResetError("New passwords do not match.");
            return;
        }

        try {
            const data = await requestApi(
                "/authservice/resetpassword",
                {
                    method: "POST",
                    body: JSON.stringify({
                        currentPassword: resetCurrentPassword,
                        newPassword: resetNewPassword
                    })
                }
            );

            setResetMessage(data.message || "Password reset request sent.");
            setResetCurrentPassword("");
            setResetNewPassword("");
            setResetConfirmPassword("");
        } catch (error) {
            setResetError(error.message || "Could not reset password. Please try again.");
        }
    }

    async function requestApi(
        path,
        options = {}
    ) {

        const res = await fetch(
            apibaseurl + path,
            {
                ...options,
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    ...(options.headers || {})
                }
            }
        );

        if (!res.ok)
            throw new Error("Request failed");

        const data = await res.json();

        if (data.code && data.code !== 200)
            throw new Error(
                data.message || "Request failed"
            );

        return data;
    }

    async function loadUsers() {

        try {

            const data = await requestApi(
                "/authservice/listusers"
            );

            console.log(data);

            if (data.code === 200) {

                const savedStatuses = JSON.parse(
                    localStorage.getItem(userStatusStorageKey)
                    || "{}"
                );

                setUsers(
                    data.data.map((user) => ({
                        ...user,
                        status:
                            savedStatuses[user.id]
                            ?? savedStatuses[user.email]
                            ?? user.status
                    }))
                );
            }

        } catch (error) {

            console.error(error);
        }
    }

    function getRoleName(roleValue) {

        const role = roles.find(
            (item) =>
                String(item.role) === String(roleValue)
                || String(item.rolename) === String(roleValue)
        );

        return role?.rolename || roleValue;
    }

    function isAdminRole(roleValue) {

        return String(roleValue) === "3"
            || normalizeRoleName(getRoleName(roleValue)) === "admin";
    }

    function isUserActive(status) {

        return status === 1
            || status === "1"
            || String(status).toLowerCase() === "active";
    }

    async function toggleUserStatus(user) {

        const nextStatus = isUserActive(user.status) ? 0 : 1;
        const userKey = user.id || user.email;
        const savedStatuses = JSON.parse(
            localStorage.getItem(userStatusStorageKey)
            || "{}"
        );

        savedStatuses[userKey] = nextStatus;

        localStorage.setItem(
            userStatusStorageKey,
            JSON.stringify(savedStatuses)
        );

        setUsers((prev) =>
            prev.map((item) =>
                (item.id || item.email) === userKey
                    ? {
                        ...item,
                        status: nextStatus
                    }
                    : item
            )
        );

        try {

            if (!user.id)
                throw new Error(
                    "User id is missing from listusers response."
                );

            await requestApi(
                "/authservice/updateuserstatus",
                {
                    method: "POST",

                    body: JSON.stringify({
                        id: user.id,
                        status: nextStatus
                    })
                }
            );

            alert(
                nextStatus === 1
                    ? "User account activated and saved."
                    : "User account deactivated and saved."
            );

        } catch (error) {

            console.error(error);

            alert(
                nextStatus === 1
                    ? "User account activated locally. Start backend on port 8004 to save in database."
                    : "User account deactivated locally. Start backend on port 8004 to save in database."
            );
        }
    }

    async function loadRoleManagerData() {

        try {

            const [
                rolesResponse,
                menusResponse
            ] = await Promise.all([

                fetch(
                    apibaseurl + "/authservice/roles",
                    { credentials: "include" }
                ),

                fetch(
                    apibaseurl + "/authservice/menus",
                    { credentials: "include" }
                )
            ]);

            if (rolesResponse.ok) {

                const data =
                    await rolesResponse.json();

                setRoles(
                    data.data
                    || data.roles
                    || data
                );
            }

            if (menusResponse.ok) {

                const data =
                    await menusResponse.json();

                const menus =
                    data.data
                    || data.menus
                    || data;

                const managedMenus = [...menus];

                if (!managedMenus.some((m) => m.menu === "Roles")) {
                    managedMenus.push(fallbackMenus[5]);
                }

                if (!managedMenus.some((m) => m.menu === "Role Manager")) {
                    managedMenus.push(fallbackMenus[6]);
                }

                setAllMenus(managedMenus);
            }

        } catch {

            setAllMenus(fallbackMenus);
        }
    }

    async function addRole() {

        const name = roleName.trim();

        if (!name)
            return;

        try {

            const data = await requestApi(
                "/authservice/addrole",
                {
                    method: "POST",

                    body: JSON.stringify({
                        rolename: name
                    })
                }
            );

            const savedRole = {
                role: data.role,
                rolename: data.rolename || name
            };

            setRoles((prev) => [
                ...prev.filter(
                    (role) =>
                        String(role.role) !== String(savedRole.role)
                ),
                savedRole
            ]);

            setRoleName("");

            alert("Role saved in database.");

        } catch (error) {

            console.error(error);

            alert("Role was not saved. Please check backend/database.");
        }
    }

    async function addMenu() {

        const name = menuName.trim();

        if (!name)
            return;

        try {

            const data = await requestApi(
                "/authservice/addmenu",
                {
                    method: "POST",

                    body: JSON.stringify({
                        menu: name
                    })
                }
            );

            const savedMenu = {
                mid: data.mid,
                icon: data.icon || "dashboard.png",
                menu: data.menu || name
            };

            setAllMenus((prev) => [
                ...prev.filter(
                    (menu) =>
                        String(menu.mid) !== String(savedMenu.mid)
                ),
                savedMenu
            ]);

            setMenuName("");

            alert("Menu saved in database.");

        } catch (error) {

            console.error(error);

            alert("Menu was not saved. Please check backend/database.");
        }
    }

    async function saveRoleMapping() {

        if (
            !selectedRole
            || selectedMenuIds.length === 0
        )
            return;

        const mappingData = {

            role: Number(selectedRole),

            mids: selectedMenuIds.map(
                (mid) => Number(mid)
            )
        };

        try {

            await requestApi(
                "/authservice/maprolemenus",
                {
                    method: "POST",

                    body: JSON.stringify(mappingData)
                }
            );

            alert("Menu mapping saved.");

        } catch (error) {

            console.error(error);

            alert(error.message);
        }
    }

    async function loadRoleMenus(roleValue) {

        if (!roleValue) {

            setSelectedMenuIds([]);

            return;
        }

        try {

            const data = await requestApi(
                `/authservice/rolemenus/${roleValue}`
            );

            setSelectedMenuIds(
                (data.mids || []).map((mid) => Number(mid))
            );

        } catch (error) {

            console.error(error);

            setSelectedMenuIds([]);
        }
    }

    function normalizeTask(task) {

        return {
            ...task,
            id: task.tid || task.id,
            name: task.title || task.name || "",
            description: task.description || "",
            priority: task.priority || task.priorityName || task.taskPriority || "Medium",
            status: task.status || "Pending"
        };
    }

    async function loadTasks() {

        try {

            const data = await requestApi(
                "/taskservice/tasks"
            );

            const tasks = (data.data || []).map(normalizeTask);

            setTaskList(tasks);

            setAssignedTaskList(
                tasks.map((task) => ({
                    ...task,
                    taskId: task.id,
                    assignedUser: task.assignedUser || "-",
                    assignedBy: task.assignedBy || fullname || "Admin",
                    assignedDate: task.assignedDate || "",
                    assignedTime: task.assignedTime || "",
                    priority: task.priority || "Medium"
                }))
            );

            return tasks;

        } catch (error) {

            console.error(error);

            alert("Unable to load tasks from database.");

            return [];
        }
    }

    async function loadMyTasks() {
        const assignedUser =
            userEmail
            || userName
            || localStorage.getItem("username");

        if (!assignedUser)
            return [];

        try {
            const data = await requestApi(
                `/taskservice/tasks/assigned?user=${encodeURIComponent(assignedUser)}`
            );

            const tasks = (data.data || []).map(normalizeTask);

            setAssignedTaskList(
                tasks.map((task) => ({
                    ...task,
                    taskId: task.id,
                    assignedUser: task.assignedUser || "-",
                    assignedBy: task.assignedBy || "-",
                    assignedDate: task.assignedDate || "",
                    assignedTime: task.assignedTime || "",
                    priority: task.priority || "Medium"
                }))
            );

            return tasks;
        } catch (error) {
            console.error(error);
            alert("Unable to load assigned tasks from database.");
            return [];
        }
    }

    async function addTask() {

        const name = taskName.trim();
        const description = taskDescription.trim();

        if (!name || !description)
            return;

        try {

            await requestApi(
                "/taskservice/tasks",
                {
                    method: "POST",

                    body: JSON.stringify({
                        title: name,
                        description,
                        priority: taskPriority,
                        assignedUser: "",
                        assignedBy: "",
                        assignedDate: taskDate,
                        assignedTime: taskTime,
                        status: "Pending"
                    })
                }
            );

            await loadTasks();

            setTaskName("");
            setTaskDescription("");
            setTaskPriority("Medium");

            alert("Task saved in database.");

        } catch (error) {

            console.error(error);

            alert("Task was not saved. Please check backend/database.");
        }
    }

    async function addAssignedTask() {

        if (assignableUsers.length === 0) {
            alert("No non-admin users are available to assign.");
            return;
        }

        if (!selectedTaskUser) {
            alert("Please select a user.");
            return;
        }

        if (!selectedTask) {
            alert("Please select a task.");
            return;
        }

        const selectedTaskData = taskList.find(
            (task) => String(task.id) === selectedTask
        );

        if (!selectedTaskData) {
            alert("Selected task was not found. Please refresh tasks.");
            return;
        }

        const selectedUser = users.find(
            (user) =>
                (user.email || user.fullname) === selectedTaskUser
        );

        if (!selectedUser) {
            alert("Selected user was not found. Please refresh users.");
            return;
        }

        if (isAdminRole(selectedUser?.role)) {
            alert("Admin tasks cannot be assigned to another admin.");
            return;
        }

        const assignedUser =
            selectedUser?.email
            || selectedUser?.fullname
            || selectedTaskUser;

        const assignmentData = {
            assignedUser,
            assignedBy: fullname || "Admin",
            assignedDate: taskDate,
            assignedTime: taskTime,
            priority: selectedTaskData.priority || "Medium",
            status: taskStatus
        };

        try {

            const data = await requestApi(
                `/taskservice/tasks/${selectedTaskData.id}`,
                {
                    method: "PUT",

                    body: JSON.stringify({
                        title: selectedTaskData.name,
                        description: selectedTaskData.description,
                        ...assignmentData
                    })
                }
            );

            if (data.code !== 200) {
                throw new Error(
                    data.message || "Task assignment was not saved."
                );
            }

            setTaskList((prev) =>
                prev.map((task) =>
                    String(task.id) === String(selectedTaskData.id)
                        ? {
                            ...task,
                            ...assignmentData
                        }
                        : task
                )
            );

            setAssignedTaskList((prev) =>
                prev.map((task) =>
                    String(task.taskId || task.id)
                    === String(selectedTaskData.id)
                        ? {
                            ...task,
                            ...assignmentData
                        }
                        : task
                )
            );

            const savedTasks = await loadTasks();
            const savedTask = savedTasks.find(
                (task) =>
                    String(task.id) === String(selectedTaskData.id)
            );

            if (
                normalizeLookupValue(savedTask?.assignedUser)
                !== normalizeLookupValue(assignedUser)
            ) {
                throw new Error(
                    "Task assignment was not saved in database. Please restart backend and try again."
                );
            }

            alert("Task assignment saved in database.");

        } catch (error) {

            console.error(error);

            alert(error.message || "Task assignment was not saved in database.");

            return;
        }

        setSelectedTaskUser("");
        setSelectedTask("");
        setTaskDate("");
        setTaskTime("");
        setTaskStatus("Pending");
    }

    function isTaskCompleted(status) {
        const normalizedStatus = normalizeLookupValue(status);

        return normalizedStatus.includes("completed")
            || normalizedStatus.includes("complete")
            || normalizedStatus.includes("done");
    }

    async function completeMyTask(task) {

        if (!task?.id || isTaskCompleted(task.status))
            return;

        const completedTask = {
            assignedUser: task.assignedUser || userEmail || userName,
            assignedBy: task.assignedBy || "-",
            assignedDate: task.assignedDate || "",
            assignedTime: task.assignedTime || "",
            priority: task.priority || task.taskPriority || "Medium",
            status: "Completed"
        };

        try {

            await requestApi(
                `/taskservice/tasks/${task.id}`,
                {
                    method: "PUT",

                    body: JSON.stringify({
                        title: task.name,
                        description: task.description,
                        ...completedTask
                    })
                }
            );

            setTaskList((prev) =>
                prev.map((item) =>
                    String(item.id) === String(task.id)
                        ? {
                            ...item,
                            ...completedTask
                        }
                        : item
                )
            );

            setAssignedTaskList((prev) =>
                prev.map((item) =>
                    String(item.taskId || item.id) === String(task.id)
                        ? {
                            ...item,
                            ...completedTask
                        }
                        : item
                )
            );

            alert("Task marked as completed.");

        } catch (error) {

            console.error(error);

            alert("Task was not marked completed. Please check backend/database.");
        }
    }

    async function deleteAssignedTask(assignedTaskId) {

        try {

            await requestApi(
                `/taskservice/tasks/${assignedTaskId}`,
                {
                    method: "DELETE"
                }
            );

            setAssignedTaskList((prev) =>
                prev.filter(
                    (task) =>
                        String(task.id) !== String(assignedTaskId)
                )
            );

            setTaskList((prev) =>
                prev.filter(
                    (task) =>
                        String(task.id) !== String(assignedTaskId)
                )
            );

            alert("Task deleted from database.");

        } catch (error) {

            console.error(error);

            alert("Task was not deleted. Please check backend/database.");
        }
    }

    function toggleMenu(mid) {

        setSelectedMenuIds((prev) => (

            prev.includes(mid)
                ? prev.filter((id) => id !== mid)
                : [...prev, mid]

        ));
    }

    async function logout() {

        if (isLoggingOut)
            return;

        setIsLoggingOut(true);

        const audio = okByeSoundRef.current;

        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(() => {});
        }

        try {
            await requestApi(
                "/authservice/logout",
                {
                    method: "POST"
                }
            );
        }
        catch (error) {
            console.warn("Logout request failed", error);
        }

        localStorage.removeItem("username");

        setTimeout(() => {
            window.location.replace("/");
        }, 1100);
    }

    function makeUnsignedJwtPart(value) {
        return btoa(unescape(encodeURIComponent(JSON.stringify(value))))
            .replace(/=/g, "")
            .replace(/\+/g, "-")
            .replace(/\//g, "_");
    }

    function handleJwtInput(e) {
        const { name, value } = e.target;

        setJwtForm((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    async function generateJwtToken() {
        const payload = {
            name: fullname || userName || localStorage.getItem("username") || "User",
            section: jwtForm.section.trim(),
            date: jwtForm.date,
            role: getRoleName(userRole) || "User",
            username: userName || localStorage.getItem("username") || ""
        };

        if (!payload.section || !payload.date) {
            setJwtMessage("Please enter section and date.");
            return;
        }

        try {
            const data = await requestApi(
                "/authservice/generateprofilejwt",
                {
                    method: "POST",
                    body: JSON.stringify(payload)
                }
            );

            setJwtToken(data.token || "");
            setJwtExtractedData(null);
            setJwtMessage(data.message || "JWT token generated.");
        }
        catch (error) {
            setJwtExtractedData(null);
            setJwtMessage(error.message || "Could not generate JWT token.");
        }
    }

    function generateWrongJwtToken() {
        const wrongHeader = {
            alg: "HS256",
            typ: "JWT"
        };

        const wrongPayload = {
            name: fullname || userName || localStorage.getItem("username") || "User",
            section: jwtForm.section.trim() || "Wrong Section",
            date: jwtForm.date || "2000-01-01",
            role: "Invalid",
            username: userName || localStorage.getItem("username") || ""
        };

        const wrongSignature = {
            demo: "wrong-signature",
            createdAt: new Date().toISOString()
        };

        setJwtToken(`${makeUnsignedJwtPart(wrongHeader)}.${makeUnsignedJwtPart(wrongPayload)}.${makeUnsignedJwtPart(wrongSignature)}`);
        setJwtExtractedData(null);
        setJwtMessage("Wrong token generated. Click Extract Value to test it.");
    }

    async function extractJwtValue() {
        try {
            if (!jwtToken.trim()) {
                setJwtMessage("Please enter JWT token value.");
                return;
            }

            const data = await requestApi(
                "/authservice/verifyprofilejwt",
                {
                    method: "POST",
                    body: JSON.stringify({
                        token: jwtToken.trim()
                    })
                }
            );

            setJwtExtractedData(data.data || {});
            setJwtMessage(data.message || "JWT token verified.");
        } catch (error) {
            setJwtExtractedData(null);
            setJwtMessage(error.message || "Wrong or invalid JWT token.");
        }
    }

    function handleMenuClick(menu) {

        setSelectedMenu(menu.menu);

        if (
            menu.menu === "User Manager"
            || menu.menu === "Task Manager"
        ) {

            loadUsers();
        }

        if (menu.menu === "Task Manager") {

            loadTasks();
        }

        if (
            menu.menu === "Menu"
            || menu.menu === "My Tasks"
        ) {

            loadTasks();
        }
    }

    useEffect(() => {

        callApi(
            "GET",
            apibaseurl + "/authservice/uinfo",
            null,
            null,
            (res) => {
                if (!res || res.code !== 200) {
                    logout();
                }
                else {
                    loadUinfo(res);
                }
            }
        );

        setTimeout(
            () => loadRoleManagerData(),
            0
        );

    }, []);

    useEffect(() => {
        if (
            !isAdmin
            && selectedMenu === "My Tasks"
        ) {
            loadMyTasks();
        }
    }, [isAdmin, selectedMenu, userEmail, userName]);

    useEffect(() => {
        if (selectedMenu === "Task Manager") {
            loadUsers();
            loadTasks();
        }
    }, [selectedMenu]);

    useEffect(() => {
        if (selectedMenu === "Dashboard") {
            if (isAdmin) {
                loadUsers();
                loadTasks();
            } else {
                loadMyTasks();
            }
        }
    }, [isAdmin, selectedMenu, userEmail, userName]);

    function renderContent() {

        if (selectedMenu === "Dashboard") {

            if (!isAdmin)

                return (

                    <div className='dashboard-page user-dashboard'>

                        <section className='dashboard-hero'>

                            <div>
                                <span className='dashboard-kicker'>
                                    My Workspace
                                </span>

                                <h1>
                                    Welcome
                                    <br />
                                    {fullname || "User"}
                                </h1>

                                <p>
                                    View your assigned role, accessible modules, and personal task progress in one place.
                                </p>
                            </div>

                        </section>

                        <section className='dashboard-stat-grid user-dashboard-stats'>

                            {[
                                {
                                    label: "My Tasks",
                                    value: userDashboardMetrics.totalTasks,
                                    detail: "Assigned work",
                                    tone: "blue"
                                },
                                {
                                    label: "Completed",
                                    value: userDashboardMetrics.completedTasks,
                                    detail: "Finished tasks",
                                    tone: "green"
                                },
                                {
                                    label: "In Progress",
                                    value: userDashboardMetrics.inProgressTasks,
                                    detail: "Active items",
                                    tone: "gold"
                                },
                                {
                                    label: "My Menus",
                                    value: userDashboardMetrics.visibleMenuCount,
                                    detail: "Available modules",
                                    tone: "purple"
                                }
                            ].map((stat) => (

                                <article
                                    className={`dashboard-stat dashboard-stat-${stat.tone}`}
                                    key={stat.label}
                                >
                                    <span>{stat.label}</span>
                                    <strong>{stat.value}</strong>
                                    <p>{stat.detail}</p>
                                </article>

                            ))}

                        </section>

                        <section className='dashboard-lower-grid user-dashboard-grid'>

                            <article className='dashboard-panel dashboard-status-card'>
                                <div className='dashboard-panel-header'>
                                    <h2>My Task Status</h2>
                                    <span>{userDashboardMetrics.totalTasks} Total</span>
                                </div>

                                <div
                                    className='dashboard-ring dashboard-ring-large'
                                    style={{
                                        "--progress": `${userDashboardMetrics.completedPercent}%`
                                    }}
                                >
                                    <div>
                                        <strong>
                                            {userDashboardMetrics.completedTasks}
                                        </strong>
                                        <span>Done</span>
                                    </div>
                                </div>

                                <div className='dashboard-legend'>
                                    <span>
                                        <i className='legend-dot legend-completed'></i>
                                        Completed {userDashboardMetrics.completedTasks}
                                    </span>
                                    <span>
                                        <i className='legend-dot legend-progress'></i>
                                        In Progress {userDashboardMetrics.inProgressTasks}
                                    </span>
                                    <span>
                                        <i className='legend-dot legend-pending'></i>
                                        Pending {userDashboardMetrics.pendingTasks}
                                    </span>
                                </div>
                            </article>

                            <article className='dashboard-panel'>
                                <div className='dashboard-panel-header'>
                                    <h2>Profile Snapshot</h2>
                                    <span>Account</span>
                                </div>

                                <div className='insight-list'>
                                    <div>
                                        <span>Role</span>
                                        <strong>{userDashboardMetrics.roleName}</strong>
                                    </div>
                                    <div>
                                        <span>Menus</span>
                                        <strong>{userDashboardMetrics.visibleMenuCount}</strong>
                                    </div>
                                    <div>
                                        <span>Status</span>
                                        <strong>Active</strong>
                                    </div>
                                </div>
                            </article>

                            <article className='dashboard-panel'>
                                <div className='dashboard-panel-header'>
                                    <h2>Recent Tasks</h2>
                                    <span>Latest</span>
                                </div>

                                <div className='user-task-preview'>
                                    {userDashboardMetrics.recentTasks.length === 0 && (
                                        <div className='user-task-empty'>
                                            No tasks assigned yet.
                                        </div>
                                    )}

                                    {userDashboardMetrics.recentTasks.map((task, index) => (
                                        <div
                                            className='user-task-item'
                                            key={task.id || index}
                                        >
                                            <strong>{task.name || "Task"}</strong>
                                            <span>{task.status || "Pending"}</span>
                                        </div>
                                    ))}
                                </div>
                            </article>

                        </section>

                    </div>
                );

            return (

                <div className='dashboard-page admin-dashboard'>

                    <section className='dashboard-hero'>

                        <div>
                            <span className='dashboard-kicker'>
                                Command Center
                            </span>

                            <h1>
                                Welcome
                                <br />
                                {fullname || "User"}
                            </h1>

                            <p>
                                Track users, roles, menu access, and task progress from a single live overview.
                            </p>
                        </div>

                    </section>

                    <section className='dashboard-stat-grid'>

                        {[
                            {
                                label: "Total Users",
                                value: dashboardMetrics.totalUsers,
                                detail: "Registered accounts",
                                tone: "blue"
                            },
                            {
                                label: "Total Roles",
                                value: dashboardMetrics.totalRoles,
                                detail: "Access groups",
                                tone: "purple"
                            },
                            {
                                label: "Total Menus",
                                value: dashboardMetrics.totalMenus,
                                detail: "Mapped features",
                                tone: "green"
                            },
                            {
                                label: "Total Tasks",
                                value: dashboardMetrics.totalTasks,
                                detail: "Workflow items",
                                tone: "gold"
                            }
                        ].map((stat) => (

                            <article
                                className={`dashboard-stat dashboard-stat-${stat.tone}`}
                                key={stat.label}
                            >
                                <span>{stat.label}</span>
                                <strong>{stat.value}</strong>
                                <p>{stat.detail}</p>
                            </article>

                        ))}

                    </section>

                    <section className='dashboard-lower-grid'>

                        <article className='dashboard-panel dashboard-status-card'>
                            <div className='dashboard-panel-header'>
                                <h2>Task Status</h2>
                                <span>{dashboardMetrics.totalTasks} Total</span>
                            </div>

                            <div
                                className='dashboard-ring dashboard-ring-large'
                                style={{
                                    "--progress": `${dashboardMetrics.completedPercent}%`
                                }}
                            >
                                <div>
                                    <strong>
                                        {dashboardMetrics.completedTasks}
                                    </strong>
                                    <span>Completed</span>
                                </div>
                            </div>

                            <div className='dashboard-legend'>
                                <span>
                                    <i className='legend-dot legend-completed'></i>
                                    Completed {dashboardMetrics.completedTasks}
                                </span>
                                <span>
                                    <i className='legend-dot legend-progress'></i>
                                    In Progress {dashboardMetrics.inProgressTasks}
                                </span>
                                <span>
                                    <i className='legend-dot legend-pending'></i>
                                    Not Started {dashboardMetrics.notStartedTasks}
                                </span>
                            </div>
                        </article>

                        <article className='dashboard-panel'>
                            <div className='dashboard-panel-header'>
                                <h2>Priority Mix</h2>
                                <span>Task Urgency</span>
                            </div>

                            <div className='priority-list'>
                                {[
                                    ["High", dashboardMetrics.priorityCounts.high],
                                    ["Medium", dashboardMetrics.priorityCounts.medium],
                                    ["Low", dashboardMetrics.priorityCounts.low]
                                ].map(([label, count]) => (
                                    <div
                                        className='priority-row'
                                        key={label}
                                    >
                                        <span>{label}</span>
                                        <div className='priority-track'>
                                            <i
                                                style={{
                                                    width: `${dashboardMetrics.totalTasks ? Math.max((count / dashboardMetrics.totalTasks) * 100, count ? 8 : 0) : 0}%`
                                                }}
                                            ></i>
                                        </div>
                                        <strong>{count}</strong>
                                    </div>
                                ))}
                            </div>
                        </article>

                        <article className='dashboard-panel'>
                            <div className='dashboard-panel-header'>
                                <h2>Quick Insights</h2>
                                <span>Live Ratios</span>
                            </div>

                            <div className='insight-list'>
                                <div>
                                    <span>Users per role</span>
                                    <strong>{dashboardMetrics.usersPerRole}</strong>
                                </div>
                                <div>
                                    <span>Menus per role</span>
                                    <strong>{dashboardMetrics.menusPerRole}</strong>
                                </div>
                                <div>
                                    <span>High priority load</span>
                                    <strong>{dashboardMetrics.highPriorityPercent}%</strong>
                                </div>
                            </div>
                        </article>

                    </section>

                </div>
            );
        }

        if (selectedMenu === "Roles")

            return (

                <div className='roles-workspace'>

                    <section className='role-panel compact-panel'>

                        <label>Roles</label>

                        <input
                            value={roleName}

                            onChange={(e) =>
                                setRoleName(
                                    e.target.value
                                )
                            }
                        />

                        <button onClick={() => addRole()}>
                            Add Role
                        </button>

                    </section>

                    <section className='role-panel menu-panel'>

                        <label>Menu</label>

                        <input
                            value={menuName}

                            onChange={(e) =>
                                setMenuName(
                                    e.target.value
                                )
                            }
                        />

                        <button onClick={() => addMenu()}>
                            Add
                        </button>

                    </section>

                    <section className='role-panel mapping-panel'>

                        <div className='mapping-control'>

                            <label>
                                Map Menu with Roles
                            </label>

                            <select
                                value={selectedRole}

                                onChange={(e) => {
                                    setSelectedRole(e.target.value);
                                    loadRoleMenus(e.target.value);
                                }}
                            >

                                <option value="">
                                    Select Role
                                </option>

                                {roles.map((role) => (

                                    <option
                                        key={role.role}
                                        value={role.role}
                                    >
                                        {role.rolename}
                                    </option>

                                ))}

                            </select>

                        </div>

                        <div className='mapping-list'>

                            {allMenus.map(
                                (menu, index) => (

                                <label
                                    className='mapping-item'

                                    key={`${menu.mid}-${index}`}
                                >

                                    <input
                                        type='checkbox'

                                        checked={
                                            selectedMenuIds
                                                .includes(menu.mid)
                                        }

                                        onChange={() =>
                                            toggleMenu(menu.mid)
                                        }
                                    />

                                    <span>
                                        {menu.menu}
                                    </span>

                                </label>

                            ))}

                        </div>

                        <button
                            className='mapping-add'

                            onClick={() =>
                                saveRoleMapping()
                            }
                        >
                            Add
                        </button>

                    </section>

                </div>
            );

        if (selectedMenu === "Menu")

            return (

                <div className='profile-page'>

                    <section className='profile-card'>

                        <div className='profile-header'>
                            <div>
                                <h2>Assigned Role</h2>
                                <p>Role assigned by admin for the current user.</p>
                            </div>
                            <span className='profile-badge'>
                                {getRoleName(userRole) || "User"}
                            </span>
                        </div>

                        <div className='profile-fields'>
                            <div className='profile-field'>
                                <span>Name</span>
                                <strong>{fullname || "Not available"}</strong>
                            </div>
                            <div className='profile-field'>
                                <span>Email</span>
                                <strong>{userEmail || userName || "Not available"}</strong>
                            </div>
                            <div className='profile-field'>
                                <span>Role</span>
                                <strong>{getRoleName(userRole) || userRole || "Not available"}</strong>
                            </div>
                        </div>

                    </section>

                </div>
            );

        if (selectedMenu === "JWT Token")

            return (

                <div className='jwt-token-page'>

                    <section className='jwt-token-panel'>

                        <div className='jwt-token-form'>

                            <div className='jwt-profile-name'>
                                <span>Name</span>
                                <strong>{fullname || userName || "User"}</strong>
                            </div>

                            <input
                                name='section'
                                placeholder='Section'
                                value={jwtForm.section}
                                onChange={handleJwtInput}
                            />

                            <input
                                type='date'
                                name='date'
                                value={jwtForm.date}
                                onChange={handleJwtInput}
                            />

                            <textarea
                                className='jwt-output'
                                placeholder='JWT token value'
                                value={jwtToken}
                                onChange={(e) =>
                                    setJwtToken(e.target.value)
                                }
                            />

                        </div>

                        <div className='jwt-token-actions'>

                            <button onClick={generateJwtToken}>
                                Generate JWT Token
                            </button>

                            <button
                                className='jwt-wrong-token'
                                onClick={generateWrongJwtToken}
                            >
                                Wrong Token
                            </button>

                            <button onClick={extractJwtValue}>
                                Extract Value
                            </button>

                        </div>

                        <div className='jwt-result-box'>

                            {jwtExtractedData ? (

                                <>
                                    <p>Name: <strong>{jwtExtractedData.name}</strong></p>
                                    <p>Section: <strong>{jwtExtractedData.section}</strong></p>
                                    <p>Date: <strong>{jwtExtractedData.date}</strong></p>
                                    <p>Role: <strong>{jwtExtractedData.role}</strong></p>
                                </>

                            ) : (

                                <p>
                                    {jwtMessage || "Extracted token details will appear here."}
                                </p>

                            )}

                        </div>

                        {jwtMessage && jwtExtractedData && (
                            <div className='jwt-message'>
                                {jwtMessage}
                            </div>
                        )}

                    </section>

                </div>
            );

        if (selectedMenu === "My Tasks")

            return (

                <section className='task-table-panel'>

                    <table className='task-table'>

                        <thead>

                            <tr>
                                <th>S.No</th>
                                <th>Assigned By</th>
                                <th>Task</th>
                                <th>Priority</th>
                                <th>Task Description</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>

                        </thead>

                        <tbody>

                            {myAssignedTasks.length === 0 && (

                                <tr>
                                    <td
                                        className='task-empty'
                                        colSpan='9'
                                    >
                                        No tasks assigned yet.
                                    </td>
                                </tr>

                            )}

                            {myAssignedTasks.map((task, index) => (

                                <tr key={task.id || index}>
                                    <td>{index + 1}</td>
                                    <td>{task.assignedBy || "-"}</td>
                                    <td>{task.name || "-"}</td>
                                    <td>{task.priority || "Medium"}</td>
                                    <td>{task.description || "-"}</td>
                                    <td>{task.assignedDate || "-"}</td>
                                    <td>{task.assignedTime || "-"}</td>
                                    <td>{task.status || "-"}</td>
                                    <td>
                                        <button
                                            className={
                                                isTaskCompleted(task.status)
                                                    ? "my-task-complete is-completed"
                                                    : "my-task-complete"
                                            }
                                            disabled={isTaskCompleted(task.status)}
                                            onClick={() =>
                                                completeMyTask(task)
                                            }
                                        >
                                            {isTaskCompleted(task.status)
                                                ? "Completed"
                                                : "Complete"}
                                        </button>
                                    </td>
                                </tr>

                            ))}

                        </tbody>

                    </table>

                </section>
            );

        if (selectedMenu === "Task Manager")

            return (

                <div className='task-manager-page'>

                    <section className='task-create-panel'>

                        <div className='task-inputs'>

                            <input
                                placeholder='Task Name'
                                value={taskName}
                                onChange={(e) =>
                                    setTaskName(e.target.value)
                                }
                            />

                            <input
                                placeholder='Task Description'
                                value={taskDescription}
                                onChange={(e) =>
                                    setTaskDescription(e.target.value)
                                }
                            />

                            <select
                                value={taskPriority}
                                onChange={(e) =>
                                    setTaskPriority(e.target.value)
                                }
                            >
                                <option value='High'>High</option>
                                <option value='Medium'>Medium</option>
                                <option value='Low'>Low</option>
                            </select>

                        </div>

                        <button onClick={addTask}>
                            Add
                        </button>

                    </section>

                    <section className='task-assign-panel'>

                        <select
                            value={selectedTaskUser}
                            onChange={(e) =>
                                setSelectedTaskUser(e.target.value)
                            }
                        >

                            <option value=''>
                                {assignableUsers.length ? "User" : "No users"}
                            </option>

                            {assignableUsers.map((user, index) => (

                                <option
                                    key={`${user.email}-${index}`}
                                    value={user.email || user.fullname}
                                >
                                    {user.fullname || user.email}
                                </option>

                            ))}

                        </select>

                        <select
                            value={selectedTask}
                            onChange={(e) =>
                                setSelectedTask(e.target.value)
                            }
                        >

                            <option value=''>
                                Task
                            </option>

                            {taskList
                                .filter((task) =>
                                    !task.assignedUser
                                    || task.assignedUser === "-"
                                )
                                .map((task) => (

                                <option
                                    key={task.id}
                                    value={task.id}
                                >
                                    {task.name}
                                </option>

                            ))}

                        </select>

                        <div className='task-description-box'>
                            {
                                taskList.find(
                                    (task) =>
                                        String(task.id) === selectedTask
                                )?.description
                                || "Task Description"
                            }
                        </div>

                        <input
                            type='date'
                            value={taskDate}
                            onChange={(e) =>
                                setTaskDate(e.target.value)
                            }
                        />

                        <input
                            type='time'
                            value={taskTime}
                            onChange={(e) =>
                                setTaskTime(e.target.value)
                            }
                        />

                        <select
                            value={taskStatus}
                            onChange={(e) =>
                                setTaskStatus(e.target.value)
                            }
                        >
                            <option value='Pending'>
                                Pending
                            </option>
                            <option value='In Progress'>
                                In Progress
                            </option>
                            <option value='Completed'>
                                Completed
                            </option>
                        </select>

                        <button onClick={addAssignedTask}>
                            Add
                        </button>

                    </section>

                    <section className='task-table-panel'>

                        <table className='task-table'>

                            <thead>

                                <tr>
                                    <th>S.No</th>
                                    <th>User</th>
                                    <th>Assigned By</th>
                                    <th>Task</th>
                                    <th>Priority</th>
                                    <th>Task Description</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                    <th>Delete</th>
                                </tr>

                            </thead>

                            <tbody>

                                {assignedTaskList.length === 0 && (

                                    <tr>
                                        <td
                                            className='task-empty'
                                            colSpan='9'
                                        >
                                            No tasks added yet.
                                        </td>
                                    </tr>

                                )}

                                {assignedTaskList.map((task, index) => (

                                    <tr key={task.id}>
                                        <td>{index + 1}</td>
                                        <td>
                                            {task.assignedUser || "-"}
                                        </td>
                                        <td>
                                            {task.assignedBy || "-"}
                                        </td>
                                        <td>{task.name}</td>
                                        <td>{task.description}</td>
                                        <td>{task.assignedDate || "-"}</td>
                                        <td>{task.assignedTime || "-"}</td>
                                        <td>{task.status || "-"}</td>
                                        <td>
                                            <button
                                                className='task-delete'
                                                onClick={() =>
                                                    deleteAssignedTask(task.id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </section>

                </div>
            );

        if (selectedMenu === "My Profile")

            return (

                <div className='profile-page my-profile-page'>

                    <section className='profile-card'>

                        <div className='profile-header'>
                            <div>
                                <span className='profile-eyebrow'>Account Center</span>
                                <h2>My Profile</h2>
                                <p>Manage your identity, role, contact details, and password.</p>
                            </div>
                            <span className='profile-badge'>Active</span>
                        </div>

                        <div className='profile-layout'>
                            <aside className='profile-identity'>
                                <div className='profile-avatar'>
                                    {(fullname || userName || "U").charAt(0).toUpperCase()}
                                </div>
                                <h3>{fullname || "User"}</h3>
                                <p>{userEmail || userName || "No email available"}</p>
                                <span>{getRoleName(userRole) || userRole || "User"}</span>
                            </aside>

                            <div className='profile-main'>
                                <div className='profile-fields'>
                                    <div className='profile-field'>
                                        <span>Name</span>
                                        <strong>{fullname || "Not available"}</strong>
                                    </div>
                                    <div className='profile-field'>
                                        <span>Username</span>
                                        <strong>{userName || "Not available"}</strong>
                                    </div>
                                    <div className='profile-field'>
                                        <span>Email</span>
                                        <strong>{userEmail || "Not available"}</strong>
                                    </div>
                                    <div className='profile-field'>
                                        <span>Role</span>
                                        <strong>{getRoleName(userRole) || userRole || "Not available"}</strong>
                                    </div>
                                    <div className='profile-field'>
                                        <span>Phone</span>
                                        <strong>{userPhone || "Not available"}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='profile-reset'>
                            <div className='reset-header'>
                                <h3>Reset Password</h3>
                                <p>Enter your current password and a new password. This action is forwarded to the backend.</p>
                            </div>

                            <div className='reset-fields'>
                                <label>
                                    Current Password
                                    <input
                                        type='password'
                                        value={resetCurrentPassword}
                                        onChange={(e) => setResetCurrentPassword(e.target.value)}
                                        placeholder='Current password'
                                    />
                                </label>
                                <label>
                                    New Password
                                    <input
                                        type='password'
                                        value={resetNewPassword}
                                        onChange={(e) => setResetNewPassword(e.target.value)}
                                        placeholder='New password'
                                    />
                                </label>
                                <label>
                                    Confirm New Password
                                    <input
                                        type='password'
                                        value={resetConfirmPassword}
                                        onChange={(e) => setResetConfirmPassword(e.target.value)}
                                        placeholder='Confirm new password'
                                    />
                                </label>
                            </div>

                            <button className='reset-button' onClick={resetPassword}>
                                Reset Password
                            </button>

                            {resetError && <div className='reset-message error'>{resetError}</div>}
                            {resetMessage && <div className='reset-message success'>{resetMessage}</div>}
                        </div>

                    </section>

                </div>
            );

        if (selectedMenu === "User Manager")

            return (

                <div className='user-manager'>

                    <div className='section-header'>

                        <button onClick={loadUsers}>
                            Refresh
                        </button>

                    </div>

                    <table
                        border="1"
                        cellPadding="10"
                        width="100%"
                    >

                        <thead>

                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>

                        </thead>

                        <tbody>

                            {users.map(
                                (user, index) => (

                                <tr key={index}>
<td>{user.fullname}</td>

<td>{user.email}</td>

<td>{user.phone}</td>

<td>{getRoleName(user.role)}</td>

<td>
    {isUserActive(user.status)
        ? "Active"
        : "Inactive"}
</td>

<td>
    <button
        className={
            isUserActive(user.status)
                ? "status-toggle deactivate"
                : "status-toggle activate"
        }

        onClick={() =>
            toggleUserStatus(user)
        }
    >
        {isUserActive(user.status)
            ? "Deactivate"
            : "Activate"}
    </button>
</td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>
            );

        return (
            <div className='content-placeholder'>
                {selectedMenu}
            </div>
        );
    }

    return (

        <div className={`home ${isLoggingOut ? "is-logging-out" : ""}`}>

            <div className='home-header'>

                <img
                    src="/logo.png"
                    alt=''
                />

                <div className='info'>

                    {fullname}

                    <img
                        src="/shutdown.png"
                        alt=''

                        onClick={() => logout()}
                    />

                </div>

            </div>

            <div className='home-workspace'>

                <div className='home-menus'>

                    <ul>

                        {visibleMenus.map((m) => (

                            <li
                                className={
                                    selectedMenu === m.menu
                                        ? "active"
                                        : ""
                                }

                                key={m.mid}

                                onClick={() =>
                                    handleMenuClick(m)
                                }
                            >

                                <img
                                    src={imgurl + m.icon}
                                    alt=''
                                />

                                {m.menu}

                            </li>

                        ))}

                    </ul>

                </div>

                <div className='home-content'>

                    {selectedMenu !== "Dashboard" && (
                        <div className='content-title'>
                            {selectedMenu}
                        </div>
                    )}

                    {renderContent()}

                </div>

            </div>

            <div className='home-footer'>
                Copyright @ 2026.
                All rights reserved by
                M.Abhiram -2500030834
            </div>

            <ProgressBar isProgress={isProgress} />

            <audio
                ref={okByeSoundRef}
                src={okByeSound}
                preload="auto"
            />

            {isLoggingOut && (
                <div className='logout-door'>
                    <div className='door-panel left'></div>
                    <div className='door-panel right'></div>
                    <div className='door-message'>Logging out</div>
                </div>
            )}

        </div>
    );
}

export default Home;
