import { describe,it,expect } from 'vitest';
import { render,screen,fireEvent,cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { splitTags } from './api';
import { initials } from '@devconnect/shared';
import { Pagination, Markdown, ErrorState, DeveloperCard } from './components';
afterEach(cleanup);
describe('client components',()=>{
 it('formats unique comma separated tags',()=>expect(splitTags('React, Java, React, , CSS')).toEqual(['React','Java','CSS']));
 it('generates initials from a display name',()=>expect(initials('Alex Morgan')).toBe('AM'));
 it('pagination disables the previous button on the first page',()=>{render(<Pagination page={1} total={25} pageSize={12} onChange={()=>{}}/>);expect((screen.getByText('Previous') as HTMLButtonElement).disabled).toBe(true)});
 it('pagination advances to the next page',()=>{let page=0;render(<Pagination page={1} total={25} pageSize={12} onChange={n=>{page=n}}/>);fireEvent.click(screen.getByText('Next'));expect(page).toBe(2)});
 it('renders Markdown headings and fenced code safely',()=>{render(<Markdown content={'# Hello\n\n```js\nconst x = 1\n```\n<script>evil()</script>'}/>);expect(screen.getByRole('heading',{name:'Hello'})).toBeTruthy();expect(document.querySelector('.hljs')).toBeTruthy();expect(document.querySelector('script')).toBeNull()});
 it('renders error and retries',()=>{let retried=false;render(<ErrorState message="Network error" retry={()=>{retried=true}}/>);expect(screen.getByRole('alert').textContent).toContain('Network error');fireEvent.click(screen.getByText('Retry'));expect(retried).toBe(true)});
 it('links developer cards to profiles',()=>{render(<MemoryRouter><DeveloperCard developer={{id:'one',name:'Alex',username:'alex',headline:'Engineer',bio:'',location:'Chennai',avatarUrl:null,githubUrl:null,websiteUrl:null,skills:[{id:'s',name:'Java'}],connectionCount:2}}/></MemoryRouter>);expect(screen.getByText('View profile').getAttribute('href')).toBe('/profile/alex');expect(screen.getByText('Java')).toBeTruthy()});
});
