const { useState, useEffect } = React;

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState('Work');
  const [customCategory, setCustomCategory] = useState('');
  const [reason, setReason] = useState('');
  const [filter, setFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/tasks', {
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch tasks: ${errorText} (Status: ${response.status})`);
      }
      const data = await response.json();
      console.log('Fetched tasks:', data);
      setTasks(data);
    } catch (error) {
      console.error('Fetch error:', error);
      showToast(error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please provide a title', 'error');
      return;
    }
    if (!deadline) {
      showToast('Please provide a deadline', 'error');
      return;
    }
    const finalCategory = category === 'Other' && customCategory.trim() ? customCategory.trim() : category;
    if (!finalCategory) {
      showToast('Please select or enter a category', 'error');
      return;
    }
    const task = { 
      title: title.trim(), 
      deadline: new Date(deadline).toISOString(), 
      category: finalCategory, 
      reason: reason.trim() || null 
    };
    console.log('POST Payload:', JSON.stringify(task));
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(task)
      });
      if (!response.ok) {
        const contentType = response.headers.get('content-type');
        console.error('Response Content-Type:', contentType);
        const errorText = await response.text();
        throw new Error(`Failed to add task: ${errorText} (Status: ${response.status})`);
      }
      setTitle('');
      setDeadline('');
      setCategory('Work');
      setCustomCategory('');
      setReason('');
      fetchTasks();
      showToast('Task added successfully', 'success');
    } catch (error) {
      console.error('POST error:', error);
      showToast(error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTask = async (id) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8080/api/tasks/${id}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to delete task: ${errorText} (Status: ${response.status})`);
      }
      fetchTasks();
      showToast('Task deleted successfully', 'success');
    } catch (error) {
      console.error('Delete error:', error);
      showToast(error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAllTasks = async () => {
    if (window.confirm('Are you sure you want to delete all tasks?')) {
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:8080/api/tasks', {
          method: 'DELETE',
          headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to delete all tasks: ${errorText} (Status: ${response.status})`);
        }
        fetchTasks();
        showToast('All tasks deleted successfully', 'success');
      } catch (error) {
        console.error('Delete all error:', error);
        showToast(error.message, 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const filteredTasks = filter === 'All' 
    ? tasks 
    : tasks.filter(task => 
        filter === 'Custom' 
          ? task.category !== 'Work' && task.category !== 'Personal' 
          : task.category === filter
      );

const formatDeadline = (deadline) => {
  try {
    if (!deadline || typeof deadline !== 'string') {
      console.error('Invalid or null deadline:', deadline);
      return 'Invalid Date';
    }
    
    const date = new Date(deadline);
    if (isNaN(date.getTime())) {
      console.error('Failed to parse deadline:', deadline);
      return 'Invalid Date';
    }
    
    // Format to IST with custom format
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).replace(/(\d{2})\/(\d{2})\/(\d{4}), (\d{2}):(\d{2})/, '$3-$2-$1 $4:$5');
  } catch (e) {
    console.error('Error formatting deadline:', deadline, e);
    return 'Invalid Date';
  }
};

  return (
    <div className="app-container">
      <h1>Task Manager</h1>
      <div className="form-container">
        <input
          type="text"
          placeholder="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={title && !title.trim() ? 'invalid' : ''}
        />
        <div className={`error-message ${title && !title.trim() ? 'visible' : ''}`}>
          Title cannot be empty
        </div>
        <input
          type="datetime-local"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className={deadline && !deadline ? 'invalid' : ''}
        />
        <div className={`error-message ${deadline && !deadline ? 'visible' : ''}`}>
          Deadline is required
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={category === 'Other' && !customCategory.trim() ? 'invalid' : ''}
        >
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Other">Other</option>
        </select>
        <div className={`error-message ${category === 'Other' && !customCategory.trim() ? 'visible' : ''}`}>
          Category cannot be empty
        </div>
        {category === 'Other' && (
          <>
            <input
              type="text"
              placeholder="Enter custom category"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              className={customCategory && !customCategory.trim() ? 'invalid' : ''}
            />
            <div className={`error-message ${customCategory && !customCategory.trim() ? 'visible' : ''}`}>
              Custom category cannot be empty
            </div>
          </>
        )}
        <textarea
          placeholder="Reason for task"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <button
          onClick={addTask}
          disabled={!title.trim() || !deadline || (category === 'Other' && !customCategory.trim())}
        >
          Add Task
        </button>
      </div>
      <div className="filter-container">
        <div className="task-count">Tasks: {filteredTasks.length}</div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All</option>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Custom">Custom</option>
        </select>
        <button onClick={deleteAllTasks}>Clear All Tasks</button>
      </div>
      {isLoading && <div className="spinner"></div>}
      {!isLoading && filteredTasks.length === 0 ? (
        <p className="no-tasks">No tasks available.</p>
      ) : (
        !isLoading && (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Deadline</th>
                <th>Category</th>
                <th>Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.title}</td>
                  <td>{formatDeadline(task.deadline)}</td>
                  <td>{task.category}</td>
                  <td>{task.reason || 'N/A'}</td>
                  <td>
                    <a href="#" className="delete-button" onClick={() => deleteTask(task.id)}>
                      Delete
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.message}
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);