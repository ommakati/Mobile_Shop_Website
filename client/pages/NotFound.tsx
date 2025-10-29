import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home, Search, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">JJ</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">JJ Mobile</h1>
                <p className="text-xs text-gray-500">Premium Mobile Store</p>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="text-center px-4 mt-16">
        <div className="max-w-md mx-auto">
          {/* 404 Illustration */}
          <div className="mb-8">
            <div className="relative">
              <div className="w-48 h-48 mx-auto bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
                <ShoppingBag className="w-24 h-24 text-indigo-400" />
              </div>
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-r from-red-400 to-pink-400 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-2xl">!</span>
              </div>
            </div>
          </div>

          {/* Error Message */}
          <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Oops! Product Not Found
          </h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
          </p>

          {/* Action Buttons */}
          <div className="space-y-4">
            <Link to="/">
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl">
                <Home className="w-5 h-5 mr-2" />
                Back to Home
              </Button>
            </Link>

            <div className="flex gap-3">
              <Link to="/?category=smartphones" className="flex-1">
                <Button variant="outline" className="w-full rounded-xl py-3">
                  <Search className="w-4 h-4 mr-2" />
                  Browse Phones
                </Button>
              </Link>
              <Link to="/?category=airpods" className="flex-1">
                <Button variant="outline" className="w-full rounded-xl py-3">
                  <Search className="w-4 h-4 mr-2" />
                  Browse Airpods
                </Button>
              </Link>
            </div>
          </div>

          {/* Help Text */}
          <div className="mt-12 p-6 bg-white/60 rounded-2xl border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-2">Need Help?</h3>
            <p className="text-sm text-gray-600">
              Contact our support team at{" "}
              <a href="mailto:jjmobile12@gmail.com" className="text-indigo-600 hover:text-indigo-700 font-medium">
                jjmobile12@gmail.com
              </a>{" "}
              or call{" "}
              <a href="tel:9601183825" className="text-indigo-600 hover:text-indigo-700 font-medium">
                9601183825
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center text-sm text-gray-600">
            © 2024 JJ Mobile. All rights reserved. | Built with ❤️ in India
          </div>
        </div>
      </footer>
    </div>
  );
};

export default NotFound;
