terraform {
  required_providers {
    scaleway = {
      source = "scaleway/scaleway"
    }
  }
  required_version = ">= 0.13"
}


//var 
variable "project_name" {
  type    = string
  default = "calculatrice"
}

variable "envs" {
  type    = list(string)
  default = ["dev", "prod"]
}

variable "owner" {
  type    = string
  default = "esteban-mezazem"
}



//registre de conteneur 
resource "scaleway_registry_namespace" "registry" {
  name = "${var.project_name}-${var.owner}"

}



//cluster Kubernetes 
resource "scaleway_k8s_cluster" "cluster" {
  name                        = "${var.project_name}-cluster-${var.owner}"
  version                     = "1.32.3"
  cni                         = "cilium"
  delete_additional_resources = false
}

resource "scaleway_k8s_pool" "pool" {
  cluster_id = scaleway_k8s_cluster.cluster.id
  name       = "default-pool"
  node_type  = "DEV1-M"
  size       = 1
}


//Database Dev + Prod 
resource "scaleway_rdb_instance" "sql" {
  name          = "${var.project_name}-sql"
  node_type     = "DB-DEV-S"
  engine        = "PostgreSQL-15"
  is_ha_cluster = false
}

resource "scaleway_rdb_database" "db" {
  for_each    = toset(var.envs)
  instance_id = scaleway_rdb_instance.sql.id
  name        = "${var.project_name}-${each.key}"
}




//load Balencer Dev + Prod 
resource "scaleway_lb" "lb" {
  for_each = toset(var.envs)

  name = "${var.project_name}-${each.key}"
  type = "LB-S"
}




//entree DNS
resource "scaleway_domain_record" "dns" {
  for_each = toset(var.envs)

  dns_zone = "polytech-dijon.kiowy.net"
  name = (each.key == "prod"
    ? "${var.project_name}-${var.owner}"
  : "${var.project_name}-dev-${var.owner}")

  type = "A"
  data = scaleway_lb.lb[each.key].ip_address
}





