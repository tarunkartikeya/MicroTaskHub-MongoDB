import { useEffect, useRef, useState } from 'react';
import { imgurl, callApi, apibaseurl } from './lib';
import './App.css';
import ProgressBar from './components/ProgressBar.jsx';
import invalidCredentialSound from '../fahhhhh.mp3';

const App = () => {
    const defaultRoles = [
        { role: 1, rolename: "User" },
        { role: 2, rolename: "Manager" },
        { role: 3, rolename: "Admin" }
    ];
    const [isSignin, setIsSignIn] = useState(true);
    const finput = useRef();
    const [isProgress, setIsProgress] = useState(false);
    const [isBreaking, setIsBreaking] = useState(false);
    const [errorData, setErrorData] = useState({});
    const [roleOptions, setRoleOptions] = useState(defaultRoles);
    const invalidSoundRef = useRef(null);

    const [signupData, setSignupData] = useState({
        fullname: "",
        phone: "",
        email: "",
        role: "1",
        password: "",
        retypepassword: ""
    });

    const [signinData, setSigninData] = useState({
        username: "",
        password: ""
    });

    useEffect(()=>{
        setTimeout(() => {finput.current?.focus();}, 0);
    }, [isSignin]);

    function loadRoles(res){
        if(res.code === 200 && Array.isArray(res.roles) && res.roles.length > 0)
            setRoleOptions(res.roles);
    }

    useEffect(()=>{
        callApi("GET", apibaseurl + "/authservice/roles", null, null, loadRoles);
    }, []);

    function switchWindow(){
        setIsSignIn(prev => !prev);
        setErrorData({});
        setSigninData({
            username: "",
            password: ""
        });

        setSignupData({
            fullname: "",
            phone: "",
            email: "",
            role: "1",
            password: "",
            retypepassword: ""
        });
    }

    function handleSigninInput(e){
        const {name, value} = e.target;
        setSigninData({...signinData, [name]: value});
    }

    function handleSignupInput(e){
        const {name, value} = e.target;
        setSignupData({...signupData, [name]: value});
    }

    function validateSignup(){
        let errors = {};
        if(signupData.fullname === "") errors.fullname = true;
        if(signupData.phone === "") errors.phone = true;
        if(signupData.email === "") errors.email = true;
        if(signupData.role === "") errors.role = true;
        if(signupData.password === "") errors.password = true;
        if(signupData.retypepassword === "" || signupData.password !== signupData.retypepassword) errors.retypepassword = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function validateSignin(){
        let errors = {};
        if(signinData.username === "") errors.username = true;
        if(signinData.password === "") errors.password = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function signin(){
        /*Connect backend using callApi() function from lib.js
        Refer lib.js for callApi() parameters*/
        if(validateSignin())
            return;

        setIsProgress(true);
        callApi("POST", apibaseurl + "/authservice/signin", signinData, null, signinResponseHandler);
    }

    function playInvalidCredentialSound() {
        const audio = invalidSoundRef.current;

        if (!audio)
            return;

        audio.currentTime = 0;
        audio.play().catch(() => {});
    }

    function signup(){
        /*Connect backend using callApi() function from lib.js
        Refer lib.js for callApi() parameters*/
        if(validateSignup())
            return;

        setIsProgress(true);
        callApi("POST", apibaseurl + "/authservice/signup", signupData, null, signupResponseHandler);
    }

    function signinResponseHandler(res){
        if(res.code != 200){
            playInvalidCredentialSound();
            setTimeout(() => {
                alert(res.message);
            }, 80);
        }
        else{
            localStorage.setItem("username", signinData.username);
            setIsBreaking(true);
            setTimeout(() => {
                window.location.replace("/home");
            }, 1350);
            return;
        }  
        setIsProgress(false);
    }

    function signupResponseHandler(res){
        alert(res.message);
        setIsProgress(false);
        setSignupData({
            fullname: "",
            phone: "",
            email: "",
            role: "1",
            password: "",
            retypepassword: ""
        });
        finput.current?.focus();
    }
    return (
        <div className={`app ${isBreaking ? "is-glass-breaking" : ""}`}>
            <div className='container' key={isSignin ? "signin" : "signup"}>
                <div className='container-header'>
                    <label>{isSignin ? "Login": "Create Account"}</label>
                    <img src={imgurl + "logo.png"} alt='' />
                </div>
                <div className='container-content'>
                    {isSignin? 
                        <>
                        <label>Username*</label>
                        <div className='input-group'>
                            <img src={imgurl + "user.png"} />
                            <input type='text' ref={finput} className={errorData.username ? 'error' : ''} placeholder='Enter email id' autoComplete='off' name="username" value={signinData.username} onChange={(e)=>handleSigninInput(e)} />
                        </div>
                        <label>Password*</label>
                        <div className='input-group'>
                            <img src={imgurl + "padlock.png"} />
                            <input type='password' className={errorData.password ? 'error' : ''} placeholder='Enter password' name='password' value={signinData.password} onChange={(e)=>handleSigninInput(e)} />
                        </div>
                        <p>Forgot <span>Password?</span></p>
                        <button
                            className={`run-button ${isProgress ? "is-running" : ""}`}
                            onClick={()=>signin()}
                            disabled={isProgress}
                        >
                            <span>Let's start</span>
                        </button>
                        <label onClick={()=>switchWindow()}>Don't have an account? <span>Sign up</span></label>
                        </>
                    :
                        <>
                        <label>Full Name*</label>
                        <div className='input-group'>
                            <img src={imgurl + "user.png"} />
                            <input type='text' ref={finput} className={errorData.fullname ? 'error' : ''}  placeholder='Enter full name' autoComplete='off' name='fullname' value={signupData.fullname} onChange={(e)=>handleSignupInput(e)} />
                        </div>
                        <label>Mobile Number*</label>
                        <div className='input-group'>
                            <img src={imgurl + "phone.png"} />
                            <input type='text' className={errorData.phone ? 'error' : ''} placeholder='Enter mobile number' autoComplete='off' name='phone' value={signupData.phone} onChange={(e)=>handleSignupInput(e)} />
                        </div>
                        <label>Email Address*</label>
                        <div className='input-group'>
                            <img src={imgurl + "email.png"} />
                            <input type='text' className={errorData.email ? 'error' : ''} placeholder='Enter email id' autoComplete='off' name='email' value={signupData.email} onChange={(e)=>handleSignupInput(e)} />
                        </div>
                        <label>Role*</label>
                        <div className='input-group'>
                            <img src={imgurl + "user.png"} />
                            <select className={errorData.role ? 'error' : ''} name='role' value={signupData.role} onChange={(e)=>handleSignupInput(e)}>
                                {roleOptions.map((role)=>(
                                    <option key={role.role} value={role.role}>{role.rolename}</option>
                                ))}
                            </select>
                        </div>
                        <label>Password*</label>
                        <div className='input-group'>
                            <img src={imgurl + "padlock.png"} />
                            <input type='password' className={errorData.password ? 'error' : ''} placeholder='Enter password' autoComplete='off' name='password' value={signupData.password} onChange={(e)=>handleSignupInput(e)} />
                        </div>
                        <label>Re-type Password*</label>
                        <div className='input-group'>
                            <img src={imgurl + "padlock.png"} />
                            <input type='password' className={errorData.retypepassword ? 'error' : ''} placeholder='Re-type your password' autoComplete='off' name='retypepassword' value={signupData.retypepassword} onChange={(e)=>handleSignupInput(e)} />
                        </div>
                        <button
                            className={`run-button ${isProgress ? "is-running" : ""}`}
                            onClick={()=>signup()}
                            disabled={isProgress}
                        >
                            <span>Register</span>
                        </button>
                        <label onClick={()=>switchWindow()}>Already have an account? <span>Sign in</span></label>
                        </>
                    }
                </div>
                <div className='container-footer'>Copyright 2500030723 .</div>
            </div>

            <ProgressBar isProgress={isProgress}/>

            <audio
                ref={invalidSoundRef}
                src={invalidCredentialSound}
                preload="auto"
            />

            {isBreaking && (
                <div className="glass-break-overlay" aria-hidden="true">
                    <div className="glass-crack-lines"></div>
                    {Array.from({ length: 10 }).map((_, index) => (
                        <span key={index}></span>
                    ))}
                </div>
            )}
        </div>
    );
}

export default App;
