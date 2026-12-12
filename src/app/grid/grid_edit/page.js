import { PageView } from "../service_user/AdminUpdateElementView";
import { getPageName } from "../../../components/page_part/service_repository/BaseRepository";
import { GetPostData } from "./../service_server/AdminController";


let buckwheat_type = 'grid_edit';

export const metadata = {
  title: getPageName(buckwheat_type)
};

export default async function Page({ params }) {

    let postData = GetPostData('kido', buckwheat_type);
    
    return (
        <PageView postData={postData}/>
    )
}