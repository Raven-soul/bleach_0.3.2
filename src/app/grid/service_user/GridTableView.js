'use client';

import $ from "jquery"

import Link from 'next/link'
import { Icon } from '@/components/page_part/service_server/fontawesome'

export function GridData({grid}){
    if(grid == null) return(<></>)
    else return (
        <div className="grid-abilities-data">
            {grid.map((element)=>{
                return(
                    <div className="grid-abilities-item px-1" id={element.record_type + '_' + element.id} key={element.record_type + '_key_' + element.id}>
                         <Link href={element.link + '/' + element.id} className="abilities-info-block">
                            {element.filters.map(filter =>{
                                return(
                                    <div key={'key_' + filter.name + '_' + filter.filter_item_list} hidden
                                         className={filter.code}      
                                         value={filter.value}>
                                    </div>
                                )
                            })}
                            

                            <div className="row abilities-info-block-data">
                                <div className="col left-align-data">  
                                    {element.filters.map(filter =>{
                                        if(filter.position_id == 1) {
                                            return(
                                                <span className="level" key={'filter_' + filter.id + '_position_1'}>
                                                    <span className="gray-font">
                                                        [</span>{filter.list_value}<span className="gray-font">]
                                                    </span>
                                                </span>
                                            );
                                        }
                                    })} 
                                    {element.filters.map(filter =>{
                                        if(filter.position_id == 2) {
                                            return(<></>);
                                        }
                                    })} 

                                    <span className="name">{element.name}</span>

                                    {/* 
                                    <span className="school-logo">
                                        <Icon name={element.type_logo}/>
                                    </span> 
                                    <span className="kind-logo">
                                        {(()=>{
                                            if(element.kind_value_logo != 'null') {
                                                return(<Icon name={element.kind_value_logo}/>)
                                            }
                                        })()}
                                    </span>
                                    <span className="summon-logo">
                                        {(()=>{
                                            if(element.is_summon == '1') {
                                                return(<Icon name={'faPaw'}/>)
                                            }
                                        })()}
                                    </span>*/}                                    
                                </div>
                                <div className="col-auto components">
                                    {element.filters.map(filter =>{
                                        if(filter.position_id == 4) {
                                            return(<></>);
                                        }
                                    })} 
                                    {element.filters.map(filter =>{
                                        if(filter.position_id == 5) {
                                            return(<>{filter.show_value}</>);
                                        }
                                    })}
                                    {/* {(()=>{
                                        if(element.is_requirements == true){
                                            return(<><Icon name={'faBookmark'}/>{element.components}</>)
                                        }
                                        else {
                                            return(<>{element.components}</>)
                                        }
                                    })()} */}
                                    
                                </div>
                            </div>
                            <hr className="abilities-hr-gradient"/>
                        </Link>
                    </div>
                )
            })}
        </div>
    )
}