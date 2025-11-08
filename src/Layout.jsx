import React from "react";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <style>{`
        * {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif;
        }
        
        body {
          background: #FAFAF9;
        }
        
        /* Neo-brutalism scrollbar */
        ::-webkit-scrollbar {
          width: 12px;
        }
        
        ::-webkit-scrollbar-track {
          background: white;
          border: 3px solid black;
        }
        
        ::-webkit-scrollbar-thumb {
          background: black;
          border: 2px solid white;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #333;
        }
      `}</style>
      {children}
    </div>
  );
}