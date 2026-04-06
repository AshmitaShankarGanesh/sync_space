import { useWorkspaceStore } from '../store/workspaceStore';

export default function Dashboard() {
  const { activeWorkspace, activeChannel } = useWorkspaceStore();

  return (
    <div className="flex-1 flex flex-col h-screen bg-white">
      {/* Header bar */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">
          {activeChannel ? `# ${activeChannel.name}` : 'Welcome to SyncSpace'}
        </h1>
      </div>

      {/* Main interaction placeholder */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-end">
        {activeChannel ? (
          <div className="text-center text-gray-400 my-auto">
            <div className="mb-4 inline-block p-4 bg-gray-50 rounded-full border border-gray-100 shadow-sm">
              <span className="text-4xl text-gray-300 font-bold">#</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to #{activeChannel.name}!</h2>
            <p className="max-w-md mx-auto">This is the start of the #{activeChannel.name} channel. Chat and document editing will be added in the next phase!</p>
          </div>
        ) : (
          <div className="flex justify-center flex-col items-center h-full text-center text-gray-500">
            <h2 className="text-2xl font-bold text-[#4a154b] mb-2">You're in the Workspace!</h2>
            <p>Select a channel on the left to start collaborating, or create a new one.</p>
          </div>
        )}
      </div>
      
      {/* Placeholder Input */}
      {activeChannel && (
         <div className="p-4 bg-white border-t border-gray-200">
            <div className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-gray-400 cursor-not-allowed">
                Message #{activeChannel.name} (Coming soon in Phase 4...)
            </div>
         </div>
      )}
    </div>
  );
}
