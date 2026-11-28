const toolIcons = {
  autocad: (
    <path d="M3 19.5 9.5 4h3L19 19.5h-3.1l-1.4-3.7H7.4L6.1 19.5H3Zm5.3-6.2h5.2L11 6.4l-2.7 6.9Z" />
  ),
  figma: (
    <path d="M9 2.5a3 3 0 0 0 0 6h2V2.5H9Zm0 6a3 3 0 1 0 0 6h2v-6H9Zm0 6a3 3 0 1 0 0 6 3 3 0 0 0 3-3v-3H9Zm2-12v6h3a3 3 0 1 0 0-6h-3Zm0 6v6h3a3 3 0 1 0 0-6h-3Z" />
  ),
  sketchup: (
    <path d="m4 5 8-2 8 2v14l-8 2-8-2V5Zm3 2.3v9.4l5 1.3V6l-5 1.3Zm7 0v9.4l5-1.3V8.6l-5-1.3Z" />
  ),
  photoshop: (
    <path d="M4 19V5h5.2a4.1 4.1 0 0 1 0 8.2H7V19H4Zm3-8.5h2.1a1.3 1.3 0 0 0 0-2.6H7v2.6Zm7.2 8.7c-1.1 0-2.2-.3-3-.9l.9-2.1c.7.5 1.5.8 2.3.8.7 0 1-.2 1-.6 0-.3-.4-.5-1.4-.8-1.7-.5-2.4-1.3-2.4-2.6 0-1.5 1.2-2.6 3.2-2.6 1 0 2 .3 2.7.7l-.8 2.1c-.6-.4-1.3-.6-1.9-.6-.7 0-1 .2-1 .5 0 .3.3.5 1.3.8 1.8.5 2.5 1.3 2.5 2.6 0 1.6-1.3 2.7-3.4 2.7Z" />
  ),
};

function ToolIcon({ icon, name }) {
  const iconPath = toolIcons[String(icon).toLowerCase()];
  const fallback = name?.trim()?.charAt(0).toUpperCase() || '?';

  return (
    <div className="flex min-w-20 flex-col items-center gap-2 text-center text-primary">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center border border-stone text-lg font-heading"
      >
        {iconPath ? (
          <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current">
            {iconPath}
          </svg>
        ) : (
          fallback
        )}
      </span>
      <span className="text-xs font-heading">{name || 'Unknown tool'}</span>
    </div>
  );
}

export default ToolIcon;
