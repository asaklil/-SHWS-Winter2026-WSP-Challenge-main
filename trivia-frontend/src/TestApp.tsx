function TestApp() {
  return (
    <div style={{ padding: '20px', backgroundColor: 'lightblue', minHeight: '100vh' }}>
      <h1>🧠 Test Trivia App</h1>
      <p>If you can see this, the React app is working!</p>
      <button onClick={() => alert('Button works!')}>
        Test Button
      </button>
    </div>
  )
}

export default TestApp