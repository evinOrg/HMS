import React from "react"

const DeleteAlert = ({ isOpen, onConfirm, onCancel, title, message, content, onDelete }) => {
  // Support both old and new prop formats
  if (!isOpen && !content) {
    return null
  }

  // New format with isOpen, onConfirm, onCancel, title, message
  if (isOpen) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
          <p className="text-gray-600 mb-6">{message}</p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg font-medium transition"
              onClick={onConfirm}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Old format with content and onDelete
  return (
    <div>
      <p className="text-sm">{content}</p>

      <div className="flex justify-end mt-6">
        <button
          type="button"
          className="flex text-xs font-medium text-rose-500 whitespace-nowrap bg-rose-50 border border-rose-100 rounded-lg px-4 py-2 cursor-pointer hover:bg-rose-600 hover:text-white transition-colors duration-200"
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default DeleteAlert
