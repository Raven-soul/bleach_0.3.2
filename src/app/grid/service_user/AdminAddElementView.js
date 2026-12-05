'use client';

import { BaseView } from "@/components/page_part/service_user/BasePageView";
import { EditFormView } from "./AdminEditPartView";

// базовый шаблон для страниц после layout, 
// то есть общие черты всех страниц сайта, меняется только наполнение
export function PageView({info, paramList, radioList, page_name}){
    return(
        <BaseView page={AddView(info, paramList, radioList)} page_name={page_name}/>
    );
}

function AddView(info, paramList, radioList){
    return (
        <div className="col">
            <div className="main-brown-data-area">
                <div className="main-content-block container">
                    <div className="row-2">
                        <div className="col form-area">
                            <EditFormView 
                                info={info} 
                                paramList={paramList} 
                                radioList={radioList} 
                                edit_type={'insert'}                                
                            />
                        </div>
                    </div>                                
                </div>
            </div>
        </div>
    );
}
