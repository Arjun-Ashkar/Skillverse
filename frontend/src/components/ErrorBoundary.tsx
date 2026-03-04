import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('React Error Boundary caught:', error, errorInfo);
        this.setState({ error, errorInfo });
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    minHeight: '100vh',
                    backgroundColor: '#050b14',
                    color: '#fff',
                    padding: '40px',
                    fontFamily: 'system-ui, sans-serif'
                }}>
                    <h1 style={{ color: '#ef4444', marginBottom: '20px' }}>
                        ⚠️ Something went wrong
                    </h1>
                    <div style={{
                        backgroundColor: '#1e293b',
                        padding: '20px',
                        borderRadius: '8px',
                        marginBottom: '20px'
                    }}>
                        <h2 style={{ color: '#f59e0b', marginBottom: '10px' }}>Error:</h2>
                        <pre style={{ color: '#fca5a5', whiteSpace: 'pre-wrap' }}>
                            {this.state.error?.message}
                        </pre>
                    </div>
                    {this.state.errorInfo && (
                        <div style={{
                            backgroundColor: '#1e293b',
                            padding: '20px',
                            borderRadius: '8px'
                        }}>
                            <h2 style={{ color: '#f59e0b', marginBottom: '10px' }}>Stack Trace:</h2>
                            <pre style={{
                                color: '#94a3b8',
                                fontSize: '12px',
                                overflow: 'auto',
                                whiteSpace: 'pre-wrap'
                            }}>
                                {this.state.errorInfo.componentStack}
                            </pre>
                        </div>
                    )}
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: '20px',
                            padding: '12px 24px',
                            backgroundColor: '#3b82f6',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
