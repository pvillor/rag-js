import { useRef } from "react"

export function LoginBox({ setEmail }) {
  const emailOnInput = useRef()

  function handleLogin() {
    const email = emailOnInput.current.value

    if (email.trim().length === 0) {
      return
    }

    setEmail(email)
  }

  return (
    <div className="login-background">
      <div className="login-div">
        <input className="login-input" ref={emailOnInput} />

        <button className="login-button" onClick={handleLogin}>
          Login
        </button>
      </div>
    </div>
  )
}
