import { useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar/Sidebar'
import Nav from '../../components/Nav/Nav'
import CardSearch from '../../components/Card/CardSearch'
import './Search.css'

// type Video = {
//   video_id: string;
//   [key: string]: any;
// };


function SearchPage() {
    const location = useLocation();
    const query = location.state?.query;

    const [searchResult, setSearchResult] = useState([]);

    useEffect(() => {
        const fetchSearch = async () => {
            const data = await fetch(`http://localhost:3000/result?search_query=${query}`);
            const json = await data.json();
            setSearchResult(json);
        }
        if (query){
            fetchSearch();
            console.log(query);
            console.log(searchResult);
        }
    }, [query])

    

  return (
    <section id='main-layout'>
        <Nav></Nav>
        <Sidebar></Sidebar>
        <section id='content'>
            <section className='the-cards-search'>
                {searchResult.map((result, index) => (
                    <a key={index} href={`/watch?v=${result.video_id}`}>
                        <CardSearch result={result}></CardSearch>
                    </a>
                ))}     
            </section>
        </section>
    </section>
  )
}

export default SearchPage
