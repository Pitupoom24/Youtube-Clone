import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'
import { faMicrophone } from '@fortawesome/free-solid-svg-icons'

function SearchBox() {
    const [query, setQuery] = useState('');
    const navigate = useNavigate();

    const handleSearch = (event) => {
        event.preventDefault(); // Prevent page reload
        navigate('/results', { state: { query } });
    };

    return (
        <form className='-center' onSubmit={handleSearch}>
            <div className='-search'>
                <div className='-search-box'>
                    <input
                        type='text'
                        className='-search-input'
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search"
                    />
                </div>
                <button type='submit' className='-btn'>
                    <FontAwesomeIcon icon={faMagnifyingGlass}/>
                </button>
            </div>
            <div className='-voice'>
                <FontAwesomeIcon icon={faMicrophone} style={{height: "40%"}} />
            </div>
        </form>
    );
}

export default SearchBox;
