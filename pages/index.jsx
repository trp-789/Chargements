// Use a server-side redirect to avoid client/server hydration mismatches
export default function Home(){ return null; }

export async function getServerSideProps(){
	return {
		redirect: {
			destination: '/chargements',
			permanent: false,
		},
	};
}