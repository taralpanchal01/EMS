import { Loader2 } from "lucide-react";

const Loading = () => {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full min-h-[400px]">
      <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
      <p className="text-lg font-medium text-slate-600 dark:text-slate-300">
        Loading data, please wait...
      </p>
    </div>
  );
};

export default Loading;
