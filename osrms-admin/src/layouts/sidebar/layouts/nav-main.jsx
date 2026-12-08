import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react"
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar'

export function NavMain({ items }) {
    const { pathname } = useLocation();

    const isPathActive = (url) =>
        url !== "#" && (pathname === url || pathname.startsWith(`${url}/`));

    return (
        <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => {
                    const isActive = item.items?.some((subItem) => isPathActive(subItem.url))
                        || isPathActive(item.url)
                        || (item.url === "/forms" && /^\/(school-forms|admin-forms)(\/|$)/.test(pathname));

                    return item.items?.length ? (
                        <Collapsible
                            key={`${item.title}-${pathname}`}
                            asChild
                            defaultOpen={isActive}
                            className="group/collapsible"
                        >
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton isActive={isActive} tooltip={item.title}>
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
                                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        {item.items.map((subItem) => {
                                            const isSubItemActive = isPathActive(subItem.url);

                                            return (
                                                <SidebarMenuSubItem key={subItem.title}>
                                                    <SidebarMenuSubButton asChild isActive={isSubItemActive}>
                                                        <Link to={subItem.url} aria-current={isSubItemActive ? "page" : undefined}>
                                                            <span>{subItem.title}</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            );
                                        })}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>
                    ) : (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                                <Link to={item.url} className="relative" aria-current={isActive ? "page" : undefined}>
                                    <span className="relative inline-flex">
                                        {item.icon && <item.icon />}
                                        {item.badge > 0 && (
                                            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                                        )}
                                    </span>
                                    <span>{item.title}</span>
                                    {item.badge > 0 && (
                                        <span className="ml-auto flex items-center gap-1 group-data-[collapsible=icon]/sidebar-wrapper:hidden">
                                            <span className="relative flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                                                {item.badge > 99 ? "99+" : item.badge}
                                                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-400 animate-ping" />
                                                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-500" />
                                            </span>
                                        </span>
                                    )}
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    )
}