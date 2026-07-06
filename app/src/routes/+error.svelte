<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<h1>{page.status}</h1>
<p>
	{page.error?.message || 'Unknown error'}
</p>

<ul>
	<li>
		Click <a href={resolve('/')}>here</a> to return to the homepage.
	</li>
	<li>
		Click <a href={resolve('/login')}>here</a> to return to the login page.
	</li>
</ul>
