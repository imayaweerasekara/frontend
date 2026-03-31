import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-orange-100 to-orange-300 text-center p-6">
      <h1 className="text-5xl font-extrabold text-orange-800 mb-4">FastFood App</h1>
      <p className="text-xl text-orange-700 mb-8 max-w-md">The quickest way to get your favorite meals delivered straight to your door.</p>
      <div className="flex gap-4">
        <Link href="/auth/login" className="bg-orange-600 text-white px-8 py-3 rounded-full text-lg font-bold shadow-lg hover:bg-orange-700 transition">
          Login
        </Link>
        <Link href="/auth/register" className="bg-white text-orange-800 px-8 py-3 rounded-full text-lg font-bold border border-orange-300 shadow-md hover:bg-gray-50 transition">
          Register
        </Link>
      </div>
    </div>
  );
}
