import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Trash2, Edit2, Plus, X, Check, TrendingUp, AlertCircle } from 'lucide-react';

const ExpenseTracker = () => {
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5)
  });

  const API_URL = 'http://localhost:5000/api';

  const categories = ['Food', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Other'];
  const categoryColors = {
    Food: '#dc3545',
    Transportation: '#0d6efd',
    Shopping: '#6f42c1',
    Entertainment: '#d63384',
    Bills: '#fd7e14',
    Health: '#198754',
    Other: '#6c757d'
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/expenses`);
      const data = await response.json();
      
      if (data.success) {
        setExpenses(data.data);
      } else {
        setError('Failed to fetch expenses');
      }
    } catch (err) {
      setError('Error connecting to server. Make sure backend is running on port 5000.');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.amount || !formData.description) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const url = editingId 
        ? `${API_URL}/expenses/${editingId}`
        : `${API_URL}/expenses`;
      
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(editingId ? 'Expense updated successfully!' : 'Expense added successfully!');
        await fetchExpenses();
        resetForm();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Operation failed');
      }
    } catch (err) {
      setError('Error connecting to server');
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      amount: '',
      category: 'Food',
      description: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5)
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (expense) => {
    setFormData({
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
      date: expense.date,
      time: expense.time
    });
    setEditingId(expense._id);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/expenses/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Expense deleted successfully!');
        await fetchExpenses();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Delete failed');
      }
    } catch (err) {
      setError('Error connecting to server');
      console.error('Delete error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryData = () => {
    const categoryTotals = {};
    expenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + parseFloat(exp.amount);
    });
    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }));
  };

  const getMonthlyData = () => {
    const monthlyTotals = {};
    expenses.forEach(exp => {
      const month = exp.date.slice(0, 7);
      monthlyTotals[month] = (monthlyTotals[month] || 0) + parseFloat(exp.amount);
    });
    return Object.entries(monthlyTotals)
      .sort()
      .slice(-6)
      .map(([month, total]) => ({
        month,
        total: parseFloat(total.toFixed(2))
      }));
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

  return (
    <>
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" 
        rel="stylesheet"
      />
      <style>{`
        body {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        .expense-card {
          background: rgba(255, 255, 255, 0.98);
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
          border: none;
          backdrop-filter: blur(10px);
        }
        .summary-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 20px;
          border: none;
          box-shadow: 0 10px 40px rgba(102, 126, 234, 0.4);
        }
        .expense-item {
          transition: all 0.3s ease;
          border-left: 4px solid transparent;
          border-radius: 8px;
          margin-bottom: 10px;
        }
        .expense-item:hover {
          background-color: #f8f9fa;
          border-left-color: #667eea;
          transform: translateX(5px);
        }
        .btn-custom {
          border-radius: 12px;
          font-weight: 600;
          transition: all 0.3s ease;
        }
        .btn-custom:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
        }
        .category-dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          display: inline-block;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }
        .alert-float {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 1050;
          min-width: 320px;
          animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .form-control:focus, .form-select:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.25);
        }
        .badge-custom {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .icon-wrapper {
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }
        .chart-container {
          padding: 20px;
          background: white;
          border-radius: 15px;
        }
      `}</style>
      
      <div className="container py-4 py-md-5">
        {/* Alert Messages */}
        {error && (
          <div className="alert alert-danger alert-dismissible fade show alert-float shadow-lg" role="alert">
            <div className="d-flex align-items-center">
              <AlertCircle size={20} className="me-2 flex-shrink-0" />
              <div>{error}</div>
            </div>
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        )}
        
        {success && (
          <div className="alert alert-success alert-dismissible fade show alert-float shadow-lg" role="alert">
            <div className="d-flex align-items-center">
              <Check size={20} className="me-2 flex-shrink-0" />
              <div>{success}</div>
            </div>
            <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-4 mb-md-5">
          <h1 className="display-3 fw-bold text-white mb-2">
            💰 Expense Tracker
          </h1>
          <p className="lead text-white-75 opacity-75">Track your expenses with real-time analytics</p>
        </div>

        {/* Summary Card */}
        <div className="card summary-card mb-4">
          <div className="card-body p-4">
            <div className="row align-items-center">
              <div className="col-8 col-md-9">
                <p className="mb-1 opacity-75 small text-uppercase">Total Expenses</p>
                <h2 className="display-4 fw-bold mb-2">${totalExpenses.toFixed(2)}</h2>
                <p className="mb-0 opacity-75">
                  <span className="badge bg-white text-primary me-2">{expenses.length}</span>
                  transaction{expenses.length !== 1 ? 's' : ''} recorded
                </p>
              </div>
              <div className="col-4 col-md-3 text-end">
                <div className="icon-wrapper bg-white bg-opacity-25 ms-auto">
                  <TrendingUp size={32} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Expense Button */}
        <div className="mb-4">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-light btn-lg w-100 btn-custom shadow-sm"
            disabled={loading}
          >
            {showForm ? (
              <><X size={20} className="me-2" />Cancel</>
            ) : (
              <><Plus size={20} className="me-2" />Add New Expense</>
            )}
          </button>
        </div>

        {/* Expense Form */}
        {showForm && (
          <div className="card expense-card mb-4">
            <div className="card-body p-4 p-md-5">
              <h3 className="card-title mb-4 fw-bold text-dark">
                {editingId ? '✏️ Edit Expense' : '➕ New Expense'}
              </h3>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Amount ($) *</label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: e.target.value})}
                      className="form-control"
                      placeholder="0.00"
                      disabled={loading}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="form-select form-select-lg"
                    disabled={loading}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold">Description *</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="form-control form-control-lg"
                    placeholder="What did you spend on?"
                    disabled={loading}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="form-control form-control-lg"
                    disabled={loading}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Time *</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="form-control form-control-lg"
                    disabled={loading}
                  />
                </div>
                <div className="col-12">
                  <button
                    onClick={handleSubmit}
                    className="btn btn-lg w-100 btn-custom text-white"
                    style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none'}}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Processing...
                      </>
                    ) : (
                      <>
                        <Check size={20} className="me-2" />
                        {editingId ? 'Update Expense' : 'Add Expense'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && expenses.length === 0 ? (
          <div className="text-center py-5">
            <div className="spinner-border text-light" style={{width: '3rem', height: '3rem'}} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-white mt-3 h5">Loading expenses...</p>
          </div>
        ) : (
          <>
            {/* Charts */}
            {expenses.length > 0 && (
              <div className="row g-4 mb-4">
                <div className="col-lg-6">
                  <div className="card expense-card h-100">
                    <div className="card-body chart-container">
                      <h5 className="card-title mb-4 fw-bold">📊 Expenses by Category</h5>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={getCategoryData()}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={90}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {getCategoryData().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={categoryColors[entry.name]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="card expense-card h-100">
                    <div className="card-body chart-container">
                      <h5 className="card-title mb-4 fw-bold">📈 Monthly Trend</h5>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={getMonthlyData()}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                          <XAxis dataKey="month" stroke="#666" style={{fontSize: '12px'}} />
                          <YAxis stroke="#666" style={{fontSize: '12px'}} />
                          <Tooltip 
                            formatter={(value) => `$${value.toFixed(2)}`}
                            contentStyle={{
                              background: 'rgba(255, 255, 255, 0.95)',
                              border: 'none',
                              borderRadius: '8px',
                              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Bar dataKey="total" fill="#667eea" radius={[10, 10, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Expenses List */}
            <div className="card expense-card">
              <div className="card-body p-4">
                <h5 className="card-title mb-4 fw-bold">📋 Recent Expenses</h5>
                {expenses.length === 0 ? (
                  <div className="text-center py-5">
                    <div className="mb-3" style={{fontSize: '4rem'}}>📭</div>
                    <h5 className="text-muted">No expenses yet</h5>
                    <p className="text-muted">Add your first expense to get started!</p>
                  </div>
                ) : (
                  <div className="list-group list-group-flush">
                    {expenses.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time)).map(expense => (
                      <div
                        key={expense._id}
                        className="list-group-item expense-item border-0 p-3"
                      >
                        <div className="row align-items-center g-3">
                          <div className="col-12 col-md-7">
                            <div className="d-flex align-items-start">
                              <span 
                                className="category-dot me-3 mt-1 flex-shrink-0"
                                style={{ backgroundColor: categoryColors[expense.category] }}
                              ></span>
                              <div className="flex-grow-1">
                                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                                  <strong className="h6 mb-0">{expense.description}</strong>
                                  <span 
                                    className="badge badge-custom"
                                    style={{backgroundColor: categoryColors[expense.category], color: 'white'}}
                                  >
                                    {expense.category}
                                  </span>
                                </div>
                                <small className="text-muted d-block">
                                  📅 {expense.date} • 🕐 {expense.time}
                                </small>
                              </div>
                            </div>
                          </div>
                          <div className="col-12 col-md-5">
                            <div className="d-flex align-items-center justify-content-between justify-content-md-end gap-3">
                              <h4 className="mb-0 fw-bold text-primary">${parseFloat(expense.amount).toFixed(2)}</h4>
                              <div className="btn-group shadow-sm">
                                <button
                                  onClick={() => handleEdit(expense)}
                                  className="btn btn-outline-primary"
                                  disabled={loading}
                                  title="Edit"
                                >
                                  <Edit2 size={18} />
                                </button>
                                <button
                                  onClick={() => handleDelete(expense._id)}
                                  className="btn btn-outline-danger"
                                  disabled={loading}
                                  title="Delete"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default ExpenseTracker;