import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect, type FormEvent } from "react";
import "./index.css";

interface Issue {
  id: number;
  title: string;
  body: string;
  state: string;
  html_url: string;
  labels?: Array<{ name: string; color: string }>;
  created_at?: string;
  updated_at?: string;
}

export function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<string | null>(null);

  const testAuth = async () => {
    setAuthStatus('Testing authentication...');
    try {
      const res = await fetch('/api/test-auth');
      const data = await res.json();
      if (data.success) {
        setAuthStatus(`✅ Authentication successful! Logged in as: ${data.user}`);
      } else {
        setAuthStatus(`❌ Authentication failed: ${data.error}`);
        console.log('Auth error details:', data);
      }
    } catch (err) {
      setAuthStatus(`❌ Error: ${String(err)}`);
    }
  };

  const fetchIssues = async () => {
    try {
      const res = await fetch('/api/issues');
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setIssues(data);
        setError(null);
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const createIssue = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const title = formData.get('title') as string;
    const body = formData.get('body') as string;
    const severity = formData.get('severity') as string;
    const labels = (formData.get('labels') as string)?.split(',').map(l => l.trim()).filter(Boolean) || [];
    
    // Add severity as a label
    if (severity) {
      labels.push(`severity: ${severity}`);
    }

    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body, labels })
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        // Refresh issues
        fetchIssues();
        form.reset();
      }
    } catch (err) {
      setError(String(err));
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold text-center mb-8">GitHub Issue Manager</h1>

      {authStatus && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
          {authStatus}
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="mb-4 text-center">
        <Button onClick={testAuth} variant="outline">
          Test GitHub Authentication
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Create New Issue</CardTitle>
            <CardDescription>Fill in the details to create a new GitHub issue.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={createIssue} className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input id="title" name="title" required placeholder="Brief description of the issue" />
              </div>
              <div>
                <Label htmlFor="body">Description</Label>
                <Textarea id="body" name="body" rows={4} placeholder="Detailed explanation of the issue..." />
              </div>
              <div>
                <Label htmlFor="severity">Severity</Label>
                <Select name="severity" defaultValue="medium">
                  <SelectTrigger id="severity">
                    <SelectValue placeholder="Select severity level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">🔴 Critical</SelectItem>
                    <SelectItem value="high">🟠 High</SelectItem>
                    <SelectItem value="medium">🟡 Medium</SelectItem>
                    <SelectItem value="low">🟢 Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="labels">Labels (comma-separated)</Label>
                <Input id="labels" name="labels" placeholder="bug, feature, documentation" />
              </div>
              <Button type="submit">Create Issue</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>All Issues</CardTitle>
            <CardDescription>List of all GitHub issues.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <div className="space-y-4">
                {issues.map((issue) => (
                  <div key={issue.id} className="border rounded p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold flex-1">{issue.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${issue.state === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {issue.state}
                      </span>
                    </div>
                    {issue.body && <p className="text-sm text-gray-600 mb-2">{issue.body.substring(0, 100)}...</p>}
                    {issue.labels && issue.labels.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {issue.labels.map((label) => (
                          <span 
                            key={label.name} 
                            className="text-xs px-2 py-1 rounded text-white"
                            style={{ backgroundColor: `#${label.color}` }}
                          >
                            {label.name}
                          </span>
                        ))}
                      </div>
                    )}
                    {issue.created_at && <p className="text-xs text-gray-500">Created: {new Date(issue.created_at).toLocaleDateString()}</p>}
                    <a href={issue.html_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 text-sm hover:underline">View on GitHub</a>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default App;
