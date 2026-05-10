import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

const getUserId = (req) => req.headers['x-user-id'] || 'u1';

const users = {
  u1: { id: 'u1', email: 'john@example.com', firstName: 'John', lastName: 'Doe', login_method: 'google', status: 'active', is_hintro_admin: false, createdAt: '2024-01-15T10:00:00Z', updatedAt: '2024-06-20T14:30:00Z' },
  u2: { id: 'u2', email: 'jane@example.com', firstName: 'Jane', lastName: 'Smith', login_method: 'email', status: 'active', is_hintro_admin: false, createdAt: '2024-02-10T08:00:00Z', updatedAt: '2024-07-01T09:15:00Z' }
};

const generateStats = (isEmpty) => {
  if (isEmpty) {
    return { totalSessions: 0, averageDuration: 0, totalAIInteractions: 0, lastSession: [] };
  }
  const sessions = Math.floor(Math.random() * 200) + 1;
  const avgDuration = Math.floor(Math.random() * 8000) + 1;
  const aiUsed = Math.floor(Math.random() * 70) + 1;
  
  const now = new Date();
  const lastSession = Array.from({ length: 3 }, () => {
    const d = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    return d.toISOString();
  }).sort().reverse();
  
  return { totalSessions: sessions, averageDuration: avgDuration, totalAIInteractions: aiUsed, lastSession };
};

const generateCallHistory = (isEmpty, count = 10) => {
  if (isEmpty) return [];
  
  const statuses = ['ended', 'force_ended'];
  const clients = ['Acme Corp', 'TechStart', 'BigCorp', 'StartupXYZ', 'Enterprise Inc', 'CloudCo', 'DataDriven', 'InnovateTech'];
  const descriptions = ['Sales call', 'Product demo', 'Discovery call', 'Follow-up', 'Onboarding', 'Support call', 'Contract negotiation', 'Quarterly review'];
  
  const history = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const started = new Date(now.getTime() - Math.random() * 60 * 24 * 60 * 60 * 1000);
    const duration = Math.floor(Math.random() * 3600) + 300;
    const ended = new Date(started.getTime() + duration * 1000);
    
    history.push({
      _id: `cs${i + 1}`,
      user_id: 'u2',
      status: statuses[Math.floor(Math.random() * statuses.length)],
      client: clients[Math.floor(Math.random() * clients.length)],
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      started_at: started.toISOString(),
      ended_at: ended.toISOString(),
      total_duration_seconds: duration,
      language: ['en'],
      auto_gen_ai_response: Math.random() > 0.5,
      save_transcript: Math.random() > 0.3,
      transcript: null,
      transcript_final: Math.random() > 0.5,
      transcript_updated_at: Math.random() > 0.5 ? ended.toISOString() : null,
      ai_interactions: Math.floor(Math.random() * 20),
      call_framework_id: Math.random() > 0.5 ? `cf${Math.floor(Math.random() * 5) + 1}` : null,
      participants: [{ name: 'Jane Smith', isUser: true }, { name: 'Client', isUser: false }],
      ended_reason: 'user_ended',
      createdAt: started.toISOString(),
      updatedAt: ended.toISOString()
    });
  }
  
  return history.sort((a, b) => new Date(b.started_at) - new Date(a.started_at));
};

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/auth/profile', (req, res) => {
  const userId = getUserId(req);
  const user = users[userId];
  if (!user) return res.status(404).json({ msg: 'User not found' });
  const { password, ...profile } = { ...user, password: 'hashed' };
  res.json(profile);
});

app.get('/api/auth/dashboard', (req, res) => {
  const userId = getUserId(req);
  const isEmpty = userId === 'u1';
  
  const user = users[userId];
  if (!user) return res.status(404).json({ msg: 'User not found' });
  
  res.json({
    user: { ...user },
    subscription: isEmpty ? null : { plan: 'professional', billing_cycle: 'monthly', status: 'active' },
    usage: isEmpty ? { kb_files: { used: 0, limit: 100, percentage: 0 }, vocab_terms: 0, notes: 0 } : { kb_files: { used: Math.floor(Math.random() * 500), limit: 1000, percentage: Math.floor(Math.random() * 50) }, vocab_terms: Math.floor(Math.random() * 200), notes: Math.floor(Math.random() * 50) }
  });
});

app.get('/api/call-sessions/stats', (req, res) => {
  const userId = getUserId(req);
  const isEmpty = userId === 'u1';
  res.json(generateStats(isEmpty));
});

app.get('/api/call-sessions', (req, res) => {
  const userId = getUserId(req);
  const isEmpty = userId === 'u1';
  const limit = parseInt(req.query.limit) || 10;
  const history = generateCallHistory(isEmpty, limit);
  const totalCount = history.length;
  
  res.json({
    callSessions: history,
    pagination: { page: 1, limit, totalCount, totalPages: 1, hasNextPage: false, hasPrevPage: false }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Mock server running at http://localhost:${PORT}`);
});