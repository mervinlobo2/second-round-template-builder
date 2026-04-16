export default function Designer() {
  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">Nexus Sync | Template Designer</h1>
        <div className="flex gap-3">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
            Save Template
          </button>
          <button className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg">
            Preview
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Toolbox */}
        <aside className="w-64 bg-white border-r border-slate-200 p-4">
          <h2 className="text-lg font-medium text-slate-700 mb-4">Toolbox</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
              <span className="text-slate-600">📝</span>
              <span className="text-slate-700">Text Block</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
              <span className="text-slate-600">📋</span>
              <span className="text-slate-700">Disclosure Block</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
              <span className="text-slate-600">🏠</span>
              <span className="text-slate-700">Address Block</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
              <span className="text-slate-600">✍️</span>
              <span className="text-slate-700">Signature</span>
            </div>
          </div>
        </aside>

        {/* Center - Canvas */}
        <main className="flex-1 bg-slate-100 flex items-center justify-center p-8">
          <div className="bg-white shadow-lg w-[595px] h-[842px] relative">
            {/* A4 Paper - 595x842px is A4 at 72 DPI */}
            <div className="absolute inset-0 border border-slate-300"></div>
            {/* Template content would go here */}
            <div className="p-8">
              <p className="text-slate-500 text-center">Drop components here to build your template</p>
            </div>
          </div>
        </main>

        {/* Right Sidebar - Properties */}
        <aside className="w-80 bg-white border-l border-slate-200 p-4">
          <h2 className="text-lg font-medium text-slate-700 mb-4">Properties</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-slate-600 mb-2">Selected Block Content</h3>
              <textarea
                className="w-full h-32 p-3 border border-slate-300 rounded-lg resize-none"
                placeholder="Edit the content of the selected block..."
              ></textarea>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-600 mb-2">Business Rules</h3>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500 text-sm">Business rules configuration placeholder</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}