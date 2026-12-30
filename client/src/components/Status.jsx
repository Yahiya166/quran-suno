export default function Status({ message, action, onAction }) {
  return (
    <div role="status" className="mx-auto max-w-md px-4 py-24 text-center text-slate">
      <p>{message}</p>
      {action && (
        <button onClick={onAction} className="glaze mt-5 min-h-12 rounded-full px-6 font-medium text-white">
          {action}
        </button>
      )}
    </div>
  );
}
