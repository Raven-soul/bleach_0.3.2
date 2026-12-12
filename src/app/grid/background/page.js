import { PageView } from "../service_user/GridView";
import { getPageName } from "@/components/page_part/service_repository/BaseRepository";
import { GetGridData } from "./../service_server/GridController";

let buckwheat_type = 'background';

export const metadata = {
  title: getPageName(buckwheat_type)
};

export default async function Page({ params }) {

    let gridData = GetGridData(buckwheat_type);
    
    return (
        <PageView gridData={gridData}/>
    )
}