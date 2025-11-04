import Link from 'next/link';

export default function Layout({ children }) {
	return (
		<div className="min-h-screen">
			<header className="bg-white shadow-sm">
				<div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
					<h1 className="text-xl font-semibold">Chargements</h1>
				</div>
			</header>

			<main className="max-w-4xl mx-auto p-6">{children}</main>
		</div>
	);
}