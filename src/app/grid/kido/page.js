
import { PageView } from "../service_user/GridView";
import { 
    getPageName,
    getMenuLink
} from "@/components/page_part/service_repository/BaseRepository";

import { 
    getFilterList,
    getFilterItems
} from "./../service_repository/FilterRepository";

import { 
    getBuckwheatList,
    getBuckwheatFilters
} from "./../service_repository/GridRepository";

let buckwheat_type = 'kido';

export const metadata = {
  title: getPageName(buckwheat_type)
};

export default async function Page({ params }) {
    let page_name = getPageName(buckwheat_type);

    //------------------------------------------

    let grid = getBuckwheatList(buckwheat_type);

    for(let i = 0; i<grid.length; i++){
        grid[i]['filters'] = getBuckwheatFilters(grid[i].id);
        grid[i]['link'] = getMenuLink(buckwheat_type);
    }

    console.log(grid[5]);
    //------------------------------------------

    let filters = getFilterList(buckwheat_type);

    for(let i = 0; i<filters.length; i++){
        filters[i]['content'] = getFilterItems(filters[i].id, filters[i].item_type);
    }

    //------------------------------------------
    
    return (
        <PageView grid={grid} filters={filters} page_name={page_name}/>
    )
}