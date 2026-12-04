const Modal = ({ isModalOpen, setIsModalOpen, children }) => {
  if (!isModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setIsModalOpen(false);
        }
      }}
    >
      <div className="relative mx-4 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          aria-label="Close login dialog"
          className="absolute right-4 top-2 text-3xl leading-none text-gray-500 transition hover:text-gray-800"
          onClick={() => setIsModalOpen(false)}
        >
          &times;
        </button>

        {children}
      </div>
    </div>
  );
};

export default Modal;