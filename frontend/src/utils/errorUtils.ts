export function getFriendlyErrorMessage(err: unknown): { title: string; description: string } {
  const msg = err instanceof Error ? err.message : String(err);
  
  if (msg.includes('404')) {
    return {
      title: "Data Not Found",
      description: "We couldn't find the requested information. It may have been moved or doesn't exist.",
    };
  }
  if (msg.includes('503')) {
    return {
      title: "Service Unavailable",
      description: "Our servers are currently undergoing maintenance or are overloaded. Please try again later.",
    };
  }
  if (msg.includes('500')) {
    return {
      title: "Server Error",
      description: "Something went wrong on our end. We're looking into it.",
    };
  }
  if (msg.includes('401') || msg.includes('403')) {
    return {
      title: "Authentication Required",
      description: "Your session may have expired. Please log in again.",
    };
  }
  if (msg.includes('400')) {
    return {
      title: "Invalid Request",
      description: "There was a problem with the data sent. Please try again.",
    };
  }
  if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('ECONNREFUSED')) {
    return {
      title: "Connection Error",
      description: "We couldn't connect to the server. Please check your internet connection or try again later.",
    };
  }
  
  // Default fallback
  return {
    title: "Oops! Something went wrong",
    description: "An unexpected error occurred. Please try refreshing the page.",
  };
}
