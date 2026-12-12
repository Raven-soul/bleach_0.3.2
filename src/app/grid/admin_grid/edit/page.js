import { PageView } from "./../../service_user/AdminUpdateElementView";
import { getPageName } from "@/components/page_part/service_repository/BaseRepository";
import { GetPostData } from "./../../service_server/AdminController";


let page_code = 'grid_edit';
let buckwheat_type = 'kido';

export const metadata = {
  title: getPageName(page_code)
};

export default async function Page({ params }) {

    let postData = GetPostData(buckwheat_type, page_code);
    
    return (
        <PageView postData={postData}/>
    )
}