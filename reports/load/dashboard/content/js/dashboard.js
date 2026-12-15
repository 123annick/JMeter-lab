/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.99095104515429, "KoPercent": 0.00904895484571532};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9998975462322627, 2000, 4000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9993174061433447, 2000, 4000, "T01 Open home page"], "isController": true}, {"data": [1.0, 2000, 4000, "T06 Checkout"], "isController": true}, {"data": [1.0, 2000, 4000, "T04 View product details"], "isController": true}, {"data": [1.0, 2000, 4000, "05 GET cart page"], "isController": false}, {"data": [1.0, 2000, 4000, "04 GET product details"], "isController": false}, {"data": [1.0, 2000, 4000, "T05 Add to cart"], "isController": true}, {"data": [1.0, 2000, 4000, "06a GET checkout information"], "isController": false}, {"data": [1.0, 2000, 4000, "06b GET checkout overview"], "isController": false}, {"data": [1.0, 2000, 4000, "03 GET product list"], "isController": false}, {"data": [1.0, 2000, 4000, "06c GET checkout complete"], "isController": false}, {"data": [0.9993079584775086, 2000, 4000, "01 GET home page"], "isController": false}, {"data": [1.0, 2000, 4000, "02 GET products page after login"], "isController": false}, {"data": [1.0, 2000, 4000, "T03 Search product (browse list)"], "isController": true}, {"data": [1.0, 2000, 4000, "T02 Login"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 11051, 1, 0.00904895484571532, 156.98805537960294, 85, 2067, 98.0, 399.0, 595.0, 831.4799999999996, 37.22228958678576, 964.2783580340242, 9.472418105742156], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Open home page", 1465, 1, 0.06825938566552901, 515.6744027303763, 0, 2067, 429.0, 820.0, 850.0, 1268.739999999999, 4.883935685401199, 909.3549239562462, 3.462406196764267], "isController": true}, {"data": ["T06 Checkout", 1340, 0, 0.0, 294.99477611940245, 173, 1329, 289.0, 315.0, 324.0, 498.5899999999999, 4.8292638976484366, 20.259444122218216, 2.7143070321650598], "isController": true}, {"data": ["T04 View product details", 1407, 0, 0.0, 98.2345415778251, 0, 607, 96.0, 104.0, 107.0, 184.04000000000087, 4.856966311915964, 6.764844470065968, 0.9157074866580136], "isController": true}, {"data": ["05 GET cart page", 1372, 0, 0.0, 98.57580174927118, 86, 704, 96.0, 105.0, 108.0, 133.0, 4.835958097762488, 6.80325438589148, 0.8500707593723122], "isController": false}, {"data": ["04 GET product details", 1393, 0, 0.0, 99.22110552763807, 86, 607, 96.0, 104.0, 107.0, 185.35999999999967, 4.853709272222358, 6.8282508179528, 0.924290339925156], "isController": false}, {"data": ["T05 Add to cart", 1393, 0, 0.0, 97.08973438621676, 0, 704, 96.0, 105.0, 108.0, 133.0, 4.855299526320743, 6.727492202286138, 0.840604228606881], "isController": true}, {"data": ["06a GET checkout information", 1354, 0, 0.0, 98.80649926144766, 86, 1135, 96.0, 105.0, 107.0, 130.0, 4.838288946618022, 6.806398203865628, 0.9119040690403107], "isController": false}, {"data": ["06b GET checkout overview", 1340, 0, 0.0, 98.015671641791, 86, 466, 96.0, 104.0, 107.0, 131.58999999999992, 4.851293376536393, 6.824733450391905, 0.9143550992885977], "isController": false}, {"data": ["03 GET product list", 1407, 0, 0.0, 107.04264392324095, 86, 618, 97.0, 106.0, 132.5999999999999, 324.9200000000001, 4.855374039795432, 6.830626395445543, 0.8771915989864796], "isController": false}, {"data": ["06c GET checkout complete", 1316, 0, 0.0, 99.9483282674771, 85, 491, 96.0, 104.0, 107.0, 294.97999999999956, 4.817459997876804, 6.7771055910540206, 0.9079783003810772], "isController": false}, {"data": ["01 GET home page", 1445, 1, 0.06920415224913495, 522.8117647058833, 202, 2067, 430.0, 820.4000000000001, 850.7, 1270.9399999999996, 4.8670897161257285, 918.761135546554, 3.498220733465368], "isController": false}, {"data": ["02 GET products page after login", 1424, 0, 0.0, 111.4360955056179, 85, 828, 97.0, 108.0, 291.5, 322.75, 4.85546137112228, 6.830679716642571, 0.8772073766187712], "isController": false}, {"data": ["T03 Search product (browse list)", 1422, 0, 0.0, 105.91420534458506, 0, 618, 97.0, 106.0, 131.8499999999999, 324.77, 4.854965585054081, 6.758004814422184, 0.8678655083630367], "isController": true}, {"data": ["T02 Login", 1443, 0, 0.0, 109.96950796950799, 0, 828, 97.0, 108.0, 290.0, 322.55999999999995, 4.883992486165406, 6.78034924417424, 0.8707438527017651], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 2,067 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 100.0, 0.00904895484571532], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 11051, 1, "The operation lasted too long: It took 2,067 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["01 GET home page", 1445, 1, "The operation lasted too long: It took 2,067 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
